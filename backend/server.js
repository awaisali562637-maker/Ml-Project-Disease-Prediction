const path = require("path");
const fs = require("fs");
const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");

const app = express();
const PORT = 3000;
const PYTHON_API_URL = "http://127.0.0.1:5000/predict";
const projectRoot = path.join(__dirname, "..");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 16 * 1024 * 1024 },
  fileFilter: (request, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png"];
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new Error("Only JPG, JPEG, and PNG images are allowed."));
    }
  },
});

app.use(express.static(path.join(projectRoot, "frontend")));

app.get("/sample-image", (request, response) => {
  const colorFolder = path.join(projectRoot, "color");

  if (!fs.existsSync(colorFolder)) {
    return response.status(404).send("Sample image not found.");
  }

  const cropFolders = fs
    .readdirSync(colorFolder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());

  for (const cropFolder of cropFolders) {
    const folderPath = path.join(colorFolder, cropFolder.name);
    const image = fs.readdirSync(folderPath).find((name) =>
      /\.(jpg|jpeg|png)$/i.test(name)
    );
    if (image) {
      return response.sendFile(path.join(folderPath, image));
    }
  }

  return response.status(404).send("Sample image not found.");
});

app.post("/api/predict", upload.single("image"), async (request, response) => {
  if (!request.file) {
    return response.status(400).json({ error: "Please choose an image." });
  }

  try {
    const form = new FormData();
    form.append("image", request.file.buffer, {
      filename: request.file.originalname || "leaf.jpg",
      contentType: request.file.mimetype,
    });

    const result = await axios.post(PYTHON_API_URL, form, {
      headers: form.getHeaders(),
      timeout: 30000,
      maxContentLength: 16 * 1024 * 1024,
    });

    return response.json(result.data);
  } catch (error) {
    if (error.response) {
      return response
        .status(error.response.status)
        .json(error.response.data);
    }

    return response.status(503).json({
      error: "The Python prediction API is not available.",
    });
  }
});

app.use((error, request, response, next) => {
  if (error instanceof multer.MulterError || error.message) {
    return response.status(400).json({ error: error.message });
  }
  return next(error);
});

app.listen(PORT, () => {
  console.log(`Website is running at http://127.0.0.1:${PORT}`);
});
