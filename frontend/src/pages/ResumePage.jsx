import { useEffect, useState } from 'react';
import { Card, Skeleton, Typography, Row, Col } from 'antd';
import { resumeApi } from '../api/resume.js';
import { ResumeUpload } from '../components/ResumeUpload.jsx';
import { ResumeProfileForm } from '../components/ResumeProfileForm.jsx';
import { PageHeader } from '../components/PageHeader.jsx';

const ResumeSkeleton = () => (
  <Row gutter={[20, 20]}>
    <Col xs={24} xl={16}>
      <Card className="soft-card">
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    </Col>
    <Col xs={24} xl={8}>
      <Card className="soft-card">
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    </Col>
  </Row>
);

export const ResumePage = () => {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumeApi
      .get()
      .then(setResume)
      .catch(() => setResume(null))
      .finally(() => setLoading(false));
  }, []);

  const updatedAt = resume?.updatedAt ? new Date(resume.updatedAt).toLocaleDateString(undefined, { dateStyle: 'medium' }) : null;

  return (
    <div style={{ maxWidth: 1200 }}>
      <PageHeader
        title="Resume"
        subtitle={
          resume
            ? `Your profile powers match scores and analysis${updatedAt ? ` · Updated ${updatedAt}` : ''}`
            : 'Upload your resume to unlock match scores and personalised analysis.'
        }
      />

      {loading ? (
        <ResumeSkeleton />
      ) : resume ? (
        <ResumeProfileForm
          resume={resume}
          onSaved={setResume}
          sidebarExtra={
            <Card className="soft-card" title="Replace resume">
              <Typography.Paragraph type="secondary" style={{ marginTop: -4 }}>
                Uploading a new PDF re-parses everything and replaces this profile.
              </Typography.Paragraph>
              <ResumeUpload compact onUploaded={setResume} />
            </Card>
          }
        />
      ) : (
        <Card className="soft-card" style={{ maxWidth: 720 }}>
          <ResumeUpload onUploaded={setResume} />
        </Card>
      )}
    </div>
  );
};
