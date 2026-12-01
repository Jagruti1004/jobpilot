import { useState } from 'react';
import { Upload, Alert, Spin, Typography } from 'antd';
import { CloudUploadOutlined, SafetyCertificateOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { resumeApi } from '../api/resume.js';
import { message } from '../lib/feedback.js';
import { BRAND } from '../theme.js';

const { Dragger } = Upload;
const MAX_MB = 10;

export const ResumeUpload = ({ onUploaded, compact = false }) => {
  const [uploading, setUploading] = useState(false);
  const [mockNotice, setMockNotice] = useState(false);

  // We upload manually (returning LIST_IGNORE stops antd's own upload + file list)
  const beforeUpload = async (file) => {
    if (file.type !== 'application/pdf') {
      message.error('Only PDF files are supported');
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      message.error(`File is larger than ${MAX_MB} MB`);
      return Upload.LIST_IGNORE;
    }

    setUploading(true);
    setMockNotice(false);
    try {
      const { resume, isMock } = await resumeApi.upload(file);
      setMockNotice(isMock);
      message.success(isMock ? 'Resume uploaded — fill in the details below' : 'Resume parsed successfully');
      onUploaded(resume);
    } catch (err) {
      message.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
    return Upload.LIST_IGNORE;
  };

  return (
    <div>
      {mockNotice && (
        <Alert
          type="warning"
          showIcon
          title="AI parsing unavailable"
          description="The AI service didn't respond, so the resume couldn't be auto-filled. Enter your details manually, or try uploading again."
          style={{ marginBottom: 16 }}
        />
      )}
      <Spin spinning={uploading} description="Reading your resume with AI…">
        <Dragger
          accept="application/pdf"
          multiple={false}
          showUploadList={false}
          beforeUpload={beforeUpload}
          disabled={uploading}
          style={{ background: '#fafaff', borderColor: '#c7d2fe', borderRadius: 12 }}
        >
          <div style={{ padding: compact ? '8px 16px' : '28px 16px' }}>
            <span
              style={{
                display: 'inline-grid',
                placeItems: 'center',
                width: 56,
                height: 56,
                borderRadius: 16,
                background: '#eef2ff',
                color: BRAND.primary,
                fontSize: 26,
                marginBottom: 12,
              }}
            >
              <CloudUploadOutlined />
            </span>
            <Typography.Title level={5} style={{ margin: '0 0 4px' }}>
              Drop your resume PDF here, or <span style={{ color: BRAND.primary }}>browse</span>
            </Typography.Title>
            <Typography.Text type="secondary">PDF only · up to {MAX_MB} MB</Typography.Text>
          </div>
        </Dragger>
      </Spin>

      {!compact && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center', marginTop: 20, color: '#6b7280', fontSize: 13 }}>
          <span>
            <ThunderboltOutlined /> Skills, experience and education extracted automatically
          </span>
          <span>
            <SafetyCertificateOutlined /> Only used to score your matches
          </span>
        </div>
      )}
    </div>
  );
};
