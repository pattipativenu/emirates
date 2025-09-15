# Pantry System Documentation

## Overview

The Pantry System is a comprehensive document management and text extraction solution for Emirates PulseOps that enables users to upload documents, extract text using AWS Textract, and manage pantry-related operational documents. This system integrates with AWS services for document processing and uses Supabase for data storage and real-time updates.

## System Architecture

### Frontend Components
- **Pantry Page**: Main interface for document management
- **Upload Component**: File upload interface with drag-and-drop support
- **Document Viewer**: Display processed documents and extracted text
- **Search Interface**: Search through extracted text content

### Backend Services
- **AWS S3**: Document storage
- **AWS Textract**: Text extraction from documents
- **AWS Lambda**: Processing pipeline orchestration
- **Supabase**: Metadata storage and real-time subscriptions

## Current Implementation Status

⚠️ **IMPORTANT**: The pantry system is not currently implemented in the codebase. This documentation serves as a specification for future implementation.

## Proposed Implementation

### 1. Frontend Architecture

#### Pantry Page Component Structure
```
src/pages/PantryPage.tsx
src/components/pantry/
├── PantryDashboard.tsx
├── DocumentUpload.tsx
├── DocumentList.tsx
├── DocumentViewer.tsx
├── TextExtractViewer.tsx
└── SearchInterface.tsx
```

#### Key Frontend Features
- **File Upload Interface**
  - Drag-and-drop file upload
  - Support for PDF, images (PNG, JPG, TIFF)
  - Progress indicators
  - File validation and size limits

- **Document Management**
  - List view of uploaded documents
  - Document status tracking (uploaded, processing, completed, failed)
  - Document metadata display
  - Delete and download functionality

- **Text Extraction Display**
  - Raw extracted text view
  - Formatted text with confidence scores
  - Searchable text content
  - Export functionality

### 2. Backend Architecture

#### AWS Services Configuration

##### S3 Bucket Structure
```
emirates-pulseops-pantry/
├── uploads/
│   ├── {user-id}/
│   │   ├── {document-id}/
│   │   │   ├── original.{ext}
│   │   │   ├── processed.json
│   │   │   └── extracted-text.txt
├── temp/
└── archive/
```

##### Bucket Configuration
- **Bucket Name**: `emirates-pulseops-pantry`
- **Region**: `us-east-1` (or preferred region)
- **Versioning**: Enabled
- **Encryption**: AES-256
- **Lifecycle Policy**: Move to IA after 30 days, archive after 90 days

#### AWS Textract Integration

##### Supported Document Types
- PDF documents
- PNG images
- JPEG images
- TIFF images

##### Processing Pipeline
1. **Document Upload** → S3 bucket
2. **S3 Event Trigger** → Lambda function
3. **Lambda Function** → Initiates Textract job
4. **Textract Processing** → Extracts text and metadata
5. **Results Storage** → S3 + Supabase metadata
6. **Real-time Updates** → Supabase subscriptions

### 3. Database Schema (Supabase)

#### Documents Table
```sql
CREATE TABLE pantry_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    s3_key VARCHAR(500) NOT NULL,
    s3_bucket VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'uploaded',
    textract_job_id VARCHAR(100),
    extracted_text TEXT,
    confidence_score DECIMAL(5,2),
    page_count INTEGER,
    processing_started_at TIMESTAMP WITH TIME ZONE,
    processing_completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Document Metadata Table
```sql
CREATE TABLE pantry_document_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES pantry_documents(id) ON DELETE CASCADE,
    key VARCHAR(100) NOT NULL,
    value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Text Blocks Table (for detailed Textract results)
```sql
CREATE TABLE pantry_text_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES pantry_documents(id) ON DELETE CASCADE,
    block_type VARCHAR(50) NOT NULL,
    text_content TEXT,
    confidence DECIMAL(5,2),
    page_number INTEGER,
    bounding_box JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. AWS Lambda Functions

#### Upload Handler Lambda
```javascript
// lambda/upload-handler/index.js
exports.handler = async (event) => {
    // Handle S3 upload events
    // Trigger Textract processing
    // Update Supabase status
};
```

#### Textract Processor Lambda
```javascript
// lambda/textract-processor/index.js
exports.handler = async (event) => {
    // Process Textract results
    // Store extracted text
    // Update document status
    // Send real-time updates via Supabase
};
```

### 5. Environment Variables

#### Frontend (.env.local)
```bash
# Existing variables...
VITE_SUPABASE_URL=https://xkhjuiwdqguozwtctpjc.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# AWS Configuration (for frontend uploads)
VITE_AWS_REGION=us-east-1
VITE_AWS_S3_BUCKET=emirates-pulseops-pantry
VITE_AWS_ACCESS_KEY_ID=your-access-key
VITE_AWS_SECRET_ACCESS_KEY=your-secret-key

# File Upload Limits
VITE_MAX_FILE_SIZE=10485760  # 10MB
VITE_ALLOWED_FILE_TYPES=pdf,png,jpg,jpeg,tiff
```

#### Lambda Environment Variables
```bash
SUPABASE_URL=https://xkhjuiwdqguozwtctpjc.supabase.co
SUPABASE_SERVICE_KEY=your-service-key
S3_BUCKET=emirates-pulseops-pantry
TEXTRACT_REGION=us-east-1
```

### 6. API Endpoints

#### Frontend Service Layer
```typescript
// src/services/pantryService.ts
export class PantryService {
    // Upload document to S3
    async uploadDocument(file: File): Promise<UploadResult>
    
    // Get document list
    async getDocuments(): Promise<Document[]>
    
    // Get document details
    async getDocument(id: string): Promise<Document>
    
    // Delete document
    async deleteDocument(id: string): Promise<void>
    
    // Search extracted text
    async searchDocuments(query: string): Promise<SearchResult[]>
}
```

#### Supabase RPC Functions
```sql
-- Search function
CREATE OR REPLACE FUNCTION search_pantry_documents(search_term TEXT)
RETURNS TABLE (
    id UUID,
    filename VARCHAR,
    extracted_text TEXT,
    confidence_score DECIMAL,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        d.id,
        d.filename,
        d.extracted_text,
        d.confidence_score,
        d.created_at
    FROM pantry_documents d
    WHERE d.extracted_text ILIKE '%' || search_term || '%'
    ORDER BY d.created_at DESC;
END;
$$ LANGUAGE plpgsql;
```

### 7. Security Configuration

#### S3 Bucket Policy
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowPantryUploads",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::ACCOUNT-ID:role/PantryUploadRole"
            },
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::emirates-pulseops-pantry/*"
        }
    ]
}
```

#### IAM Roles and Policies
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "textract:StartDocumentTextDetection",
                "textract:GetDocumentTextDetection",
                "textract:AnalyzeDocument"
            ],
            "Resource": "*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject"
            ],
            "Resource": "arn:aws:s3:::emirates-pulseops-pantry/*"
        }
    ]
}
```

### 8. Processing Pipeline Flow

#### Upload Process
1. **User selects file** → Frontend validation
2. **File upload** → Direct to S3 with presigned URL
3. **S3 event trigger** → Lambda function invoked
4. **Document record created** → Supabase with status "uploaded"
5. **Real-time update** → Frontend receives status update

#### Text Extraction Process
1. **Lambda processes S3 event** → Validates file type
2. **Textract job initiated** → Async processing starts
3. **Status update** → Supabase status = "processing"
4. **Textract completion** → Results retrieved
5. **Text storage** → Extracted text saved to Supabase
6. **Final status update** → Status = "completed" or "failed"
7. **Real-time notification** → Frontend receives completion update

### 9. Error Handling

#### Frontend Error States
- **Upload failures**: Network issues, file size limits, invalid formats
- **Processing failures**: Textract errors, timeout issues
- **Display errors**: Missing documents, corrupted data

#### Backend Error Handling
- **S3 upload failures**: Retry logic, error logging
- **Textract failures**: Job status monitoring, retry mechanisms
- **Database errors**: Transaction rollbacks, data consistency

### 10. Performance Considerations

#### Frontend Optimizations
- **Chunked uploads** for large files
- **Progress indicators** for user feedback
- **Lazy loading** for document lists
- **Caching** for frequently accessed documents

#### Backend Optimizations
- **Batch processing** for multiple documents
- **Parallel Textract jobs** for faster processing
- **S3 Transfer Acceleration** for global uploads
- **CloudFront CDN** for document delivery

### 11. Monitoring and Logging

#### CloudWatch Metrics
- Upload success/failure rates
- Textract processing times
- Lambda function performance
- S3 storage usage

#### Application Logging
- User upload activities
- Processing pipeline status
- Error tracking and alerting
- Performance metrics

### 12. Implementation Roadmap

#### Phase 1: Basic Upload (Week 1-2)
- [ ] Create pantry page component
- [ ] Implement file upload interface
- [ ] Set up S3 bucket and basic upload

#### Phase 2: Text Extraction (Week 3-4)
- [ ] Integrate AWS Textract
- [ ] Create Lambda processing functions
- [ ] Implement status tracking

#### Phase 3: Advanced Features (Week 5-6)
- [ ] Add search functionality
- [ ] Implement document viewer
- [ ] Add real-time updates

#### Phase 4: Production Ready (Week 7-8)
- [ ] Security hardening
- [ ] Performance optimization
- [ ] Monitoring and alerting
- [ ] User testing and feedback

### 13. Cost Estimation

#### AWS Services Monthly Costs (estimated)
- **S3 Storage**: $0.023/GB (first 50TB)
- **Textract**: $1.50 per 1,000 pages
- **Lambda**: $0.20 per 1M requests
- **Data Transfer**: $0.09/GB

#### Example Monthly Cost (1000 documents, 5 pages each)
- S3 Storage (10GB): ~$0.23
- Textract (5000 pages): ~$7.50
- Lambda (1000 invocations): ~$0.20
- **Total**: ~$8.00/month

## Conclusion

This documentation provides a comprehensive blueprint for implementing a pantry system with AWS text extraction capabilities in the Emirates PulseOps application. The system is designed to be scalable, secure, and cost-effective while providing a seamless user experience for document management and text extraction.

The implementation should follow the phased approach outlined above, with proper testing and security reviews at each stage.