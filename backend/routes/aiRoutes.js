const express = require("express");

const router = express.Router();

// AI service URL
const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "https://cyber007-8yvn.onrender.com/predict";

// URL phishing detection endpoint
router.post("/predict", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid URL."
      });
    }

    // Send URL text to Python AI service
    const response = await fetch(AI_SERVICE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const aiResult = await response.json();

    // Handle AI service errors
    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: aiResult.detail || "AI prediction failed."
      });
    }

    // Return prediction to frontend
    res.json({
      success: true,
      data: aiResult
    });

  } catch (error) {
    console.error("AI Service Error:", error.message);

    res.status(503).json({
      success: false,
      message: "AI service is unavailable. Please make sure Python AI service is running."
    });
  }
});

module.exports = router;