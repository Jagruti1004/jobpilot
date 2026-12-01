import { useEffect, useState } from 'react';
import { Form, Input, Button, Card, Tag, Timeline, Typography, Empty, Row, Col } from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  LinkedinOutlined,
  GithubOutlined,
  GlobalOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import { resumeApi } from '../api/resume.js';
import { message } from '../lib/feedback.js';
import { BRAND } from '../theme.js';

const asArray = (v) => (Array.isArray(v) ? v : []);
const icon = (C) => <C style={{ color: '#9ca3af' }} />;

const CONTACT_FIELDS = [
  { name: 'name', label: 'Full name', icon: UserOutlined },
  { name: 'email', label: 'Email', icon: MailOutlined },
  { name: 'phone', label: 'Phone', icon: PhoneOutlined },
  { name: 'location', label: 'Location', icon: EnvironmentOutlined },
  { name: 'linkedin', label: 'LinkedIn', icon: LinkedinOutlined, placeholder: 'linkedin.com/in/…' },
  { name: 'github', label: 'GitHub', icon: GithubOutlined, placeholder: 'github.com/…' },
  { name: 'portfolio', label: 'Portfolio', icon: GlobalOutlined, placeholder: 'https://…' },
];

const Muted = ({ children }) => (
  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={children} style={{ margin: '8px 0' }} />
);

export const ResumeProfileForm = ({ resume, onSaved, sidebarExtra }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Populate the form whenever a new resume comes in
  useEffect(() => {
    if (!resume) return;
    form.setFieldsValue(Object.fromEntries(CONTACT_FIELDS.map((f) => [f.name, resume[f.name] || ''])));
  }, [resume, form]);

  const onFinish = async (values) => {
    setSaving(true);
    try {
      // Only contact fields are editable; keep the parsed arrays as-is
      const updated = await resumeApi.update({
        ...values,
        skills: resume.skills,
        experience: resume.experience,
        education: resume.education,
        projects: resume.projects,
      });
      message.success('Profile saved');
      setDirty(false);
      onSaved?.(updated);
    } catch (err) {
      message.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const skills = asArray(resume?.skills);
  const experience = asArray(resume?.experience);
  const education = asArray(resume?.education);
  const projects = asArray(resume?.projects);

  return (
    <Row gutter={[20, 20]}>
      {/* Main column */}
      <Col xs={24} xl={16} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Card className="soft-card" title="Contact details">
          <Form form={form} layout="vertical" onFinish={onFinish} onValuesChange={() => setDirty(true)}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', columnGap: 16 }}>
              {CONTACT_FIELDS.map((f) => (
                <Form.Item key={f.name} name={f.name} label={f.label}>
                  <Input prefix={icon(f.icon)} placeholder={f.placeholder} />
                </Form.Item>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              {dirty && (
                <Button
                  onClick={() => {
                    form.setFieldsValue(Object.fromEntries(CONTACT_FIELDS.map((f) => [f.name, resume[f.name] || ''])));
                    setDirty(false);
                  }}
                >
                  Discard
                </Button>
              )}
              <Button type="primary" htmlType="submit" loading={saving} disabled={!dirty}>
                Save changes
              </Button>
            </div>
          </Form>
        </Card>

        <Card className="soft-card" title={`Experience${experience.length ? ` · ${experience.length}` : ''}`}>
          {experience.length === 0 ? (
            <Muted>No experience detected</Muted>
          ) : (
            <Timeline
              style={{ marginTop: 8 }}
              items={experience.map((e, i) => ({
                key: i,
                color: BRAND.primary,
                content: (
                  <div style={{ paddingBottom: 4 }}>
                    <Typography.Text strong style={{ fontSize: 15 }}>
                      {e.role}
                    </Typography.Text>
                    {e.company && <Typography.Text style={{ color: '#4b5563' }}> · {e.company}</Typography.Text>}
                    {e.duration && (
                      <Typography.Text type="secondary" style={{ display: 'block', fontSize: 13 }}>
                        {e.duration}
                      </Typography.Text>
                    )}
                    {e.description && (
                      <Typography.Paragraph style={{ margin: '6px 0 0', color: '#4b5563' }}>{e.description}</Typography.Paragraph>
                    )}
                  </div>
                ),
              }))}
            />
          )}
        </Card>

        <Card className="soft-card" title={`Projects${projects.length ? ` · ${projects.length}` : ''}`}>
          {projects.length === 0 ? (
            <Muted>No projects detected</Muted>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
              {projects.map((p, i) => (
                <div key={i} style={{ border: '1px solid #eceef3', borderRadius: 10, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <Typography.Text strong>{p.name}</Typography.Text>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name}`}>
                        <ExportOutlined />
                      </a>
                    )}
                  </div>
                  {p.description && (
                    <Typography.Paragraph type="secondary" ellipsis={{ rows: 3, expandable: true }} style={{ margin: '6px 0 0', fontSize: 13 }}>
                      {p.description}
                    </Typography.Paragraph>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </Col>

      {/* Side column */}
      <Col xs={24} xl={8} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Card className="soft-card" title={`Skills${skills.length ? ` · ${skills.length}` : ''}`}>
          {skills.length === 0 ? (
            <Muted>No skills detected</Muted>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {skills.map((s) => (
                <Tag key={s} bordered={false} style={{ margin: 0, background: '#eef2ff', color: BRAND.primaryDark, fontSize: 13, padding: '2px 10px' }}>
                  {s}
                </Tag>
              ))}
            </div>
          )}
        </Card>

        <Card className="soft-card" title="Education">
          {education.length === 0 ? (
            <Muted>No education detected</Muted>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {education.map((e, i) => (
                <div key={i}>
                  <Typography.Text strong style={{ display: 'block' }}>
                    {e.degree}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                    {[e.school, e.year].filter(Boolean).join(' · ')}
                  </Typography.Text>
                </div>
              ))}
            </div>
          )}
        </Card>

        {sidebarExtra}
      </Col>
    </Row>
  );
};
