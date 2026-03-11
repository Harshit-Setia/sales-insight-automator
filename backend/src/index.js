const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const swaggerUi = require('swagger-ui-express');

const { authenticateKey } = require('./middleware/auth');
const { parseFile } = require('./services/parser');
const { generateSummary } = require('./services/ai');
const { sendEmail } = require('./services/email');

const app = express();
const port = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Set up Multer for file uploads (store in memory for quick processing)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV and Excel files are allowed.'));
    }
  }
});

// Swagger Setup
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Sales Insight Automator API',
    version: '1.0.0',
    description: 'API for processing sales data and sending AI summaries.',
  },
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
      },
    },
  },
  security: [{ ApiKeyAuth: [] }],
  paths: {
    '/api/v1/process-sales-data': {
      post: {
        summary: 'Upload sales data and trigger AI summary email',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  file: { type: 'string', format: 'binary' },
                  email: { type: 'string', format: 'email' },
                },
                required: ['file', 'email'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Success' },
          '400': { description: 'Bad Request' },
          '401': { description: 'Unauthorized' },
          '500': { description: 'Internal Server Error' },
        },
      },
    },
  },
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Health check
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Main processing endpoint
app.post('/api/v1/process-sales-data', authenticateKey, upload.single('file'), async (req, res) => {
  try {
    const { email } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ error: 'File is required' });
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // 1. Parse File
    const parsedData = await parseFile(file.buffer, file.originalname);
    
    if (!parsedData || parsedData.length === 0) {
        return res.status(400).json({ error: 'Could not parse data or file is empty.'});
    }

    // 2. Generate Summary via AI
    const summary = await generateSummary(parsedData);

    // 3. Send Email
    await sendEmail(email, summary);

    return res.status(200).json({ message: 'Summary generated and emailed successfully' });
  } catch (error) {
    console.error('Error processing sales data:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ error: err.message || 'Something went wrong!' });
});


app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Swagger docs available at http://localhost:${port}/api-docs`);
});
