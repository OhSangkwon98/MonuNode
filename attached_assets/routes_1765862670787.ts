import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { performOCR } from "./ocr";
import multer from "multer";
import fs from "fs/promises";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB limit
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Process ID document image with OCR using Google Gemini
  app.post("/api/licenses/process", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const imagePath = req.file.path;
      const mimeType = req.file.mimetype;

      // Perform OCR with Gemini
      const ocrResult = await performOCR(imagePath, mimeType);
      const parsedData = ocrResult.data;

      // Clean up uploaded file
      await fs.unlink(imagePath);

      // Validate required fields based on document type
      const isAlienCard = parsedData.documentType === 'alien_card';
      const isPassport = parsedData.documentType === 'passport';
      const isBusinessRegistration = parsedData.documentType === 'business_registration';
      const isSafetyTraining = parsedData.documentType === 'safety_training';
      
      // For safety training, use trainingDate as issueDate if issueDate is empty
      if (isSafetyTraining && !parsedData.issueDate && parsedData.trainingDate) {
        parsedData.issueDate = parsedData.trainingDate;
      }
      
      // Check if fields are obscured (warnings indicate obscured fields)
      const hasObscuredFields = ocrResult.warnings && ocrResult.warnings.length > 0;
      
      // For passports, business registrations, and safety training, personalId is not required
      // Also allow success if personalId is obscured (intentionally hidden)
      const personalIdOk = isPassport || isBusinessRegistration || isSafetyTraining || isAlienCard || 
          parsedData.personalId || hasObscuredFields;
      const addressOk = isPassport || isSafetyTraining || parsedData.address || hasObscuredFields;
      
      const hasRequiredFields = parsedData.documentType && parsedData.name && 
          parsedData.issueDate && parsedData.authority && personalIdOk && addressOk;
      
      if (hasRequiredFields) {
        
        const license = await storage.createLicense({
          documentType: parsedData.documentType,
          type: parsedData.type || null,
          number: parsedData.number || null,
          name: parsedData.name,
          personalId: parsedData.personalId || null,
          address: parsedData.address || null,
          issueDate: parsedData.issueDate,
          authority: parsedData.authority,
          visaStatus: parsedData.visaStatus || null,
          expiryDate: parsedData.expiryDate || null,
          nationality: parsedData.nationality || null,
          gender: parsedData.gender || null,
          birthDate: parsedData.birthDate || null,
          representative: parsedData.representative || null,
          businessType: parsedData.businessType || null,
          businessCategory: parsedData.businessCategory || null,
          openDate: parsedData.openDate || null,
          trainingDate: parsedData.trainingDate || null,
          trainingHours: parsedData.trainingHours || null,
          imageUrl: null
        });

        return res.json({
          success: true,
          data: license,
          confidence: ocrResult.confidence,
          rawText: ocrResult.rawText,
          warnings: ocrResult.warnings || []
        });
      } else {
        // Return partial data if parsing failed
        return res.json({
          success: false,
          data: parsedData,
          confidence: ocrResult.confidence,
          rawText: ocrResult.rawText,
          warnings: ocrResult.warnings || [],
          error: "Could not extract all required fields from the image"
        });
      }

    } catch (error) {
      console.error("OCR processing error:", error);
      
      // Clean up file on error
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => {});
      }
      
      return res.status(500).json({ 
        error: "Failed to process image",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get all licenses
  app.get("/api/licenses", async (req, res) => {
    try {
      const licenses = await storage.getAllLicenses();
      res.json(licenses);
    } catch (error) {
      console.error("Error fetching licenses:", error);
      res.status(500).json({ error: "Failed to fetch licenses" });
    }
  });

  // Get single license
  app.get("/api/licenses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      const license = await storage.getLicense(id);
      if (!license) {
        return res.status(404).json({ error: "License not found" });
      }

      res.json(license);
    } catch (error) {
      console.error("Error fetching license:", error);
      res.status(500).json({ error: "Failed to fetch license" });
    }
  });

  // Delete license
  app.delete("/api/licenses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      await storage.deleteLicense(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting license:", error);
      res.status(500).json({ error: "Failed to delete license" });
    }
  });

  return httpServer;
}
