import { useState } from 'react';
import { Modal, Form, Input, Button, Space, Alert, Spin, Select } from 'antd';
import { LinkOutlined } from '@ant-design/icons';
import { applicationApi } from '../api/applications.js';
import { message } from '../lib/feedback.js';
import { APPLICATION_STATUSES } from '../constants/applicationStatus.js';

const STATUS_OPTIONS = APPLICATION_STATUSES.map((s) => ({ value: s.status, label: s.label }));

const toFormValues = (app) => ({
  sourceUrl: app.sourceUrl ?? '',
  company: app.company ?? '',
  role: app.role ?? '',
  location: app.location ?? '',
  experienceRequired: app.experienceRequired ?? '',
  description: app.description ?? '',
  skillsRequired: Array.isArray(app.skillsRequired) ? app.skillsRequired : [],
  status: app.status,
});

/**
 * Add a new application, or edit an existing one when `application` is passed.
 * Render with a `key` tied to the application so the form re-initialises per card.
 */
export const ApplicationFormModal = ({ open, application, onClose, onSaved }) => {
  const isEdit = Boolean(application);
  const [form] = Form.useForm();
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  const handleClose = () => {
    form.resetFields();
    setUsedFallback(false);
    onClose();
  };

  // Paste a job URL → backend extracts details → prefill the form
  const handleParseUrl = async () => {
    const url = form.getFieldValue('sourceUrl')?.trim();
    if (!url || !/^https?:\/\//.test(url)) {
      message.error('Enter a valid URL starting with http:// or https://');
      return;
    }
    setParsing(true);
    setUsedFallback(false);
    try {
      const parsed = await applicationApi.parseLink(url);
      form.setFieldsValue({
        company: parsed.company || '',
        role: parsed.role || '',
        location: parsed.location || '',
        experienceRequired: parsed.experienceRequired || '',
        description: parsed.description || '',
        skillsRequired: parsed.skillsRequired || [],
      });
      if (parsed._mock) {
        setUsedFallback(true);
        message.warning('Could not auto-extract — please fill in manually.');
      } else {
        message.success('Job details extracted!');
      }
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to parse URL');
      setUsedFallback(true);
    } finally {
      setParsing(false);
    }
  };

  const handleSave = async ({ status, ...values }) => {
    setSaving(true);
    try {
      let saved;
      if (isEdit) {
        saved = await applicationApi.update(application.id, values);
        // Status changes go through the status endpoint so column positions stay consistent
        if (status && status !== application.status) {
          saved = await applicationApi.updateStatus(application.id, status);
        }
        message.success('Application updated');
      } else {
        saved = await applicationApi.create({ ...values, status: 'SAVED' });
        message.success('Application added');
      }
      onSaved(saved, isEdit);
      handleClose();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit application' : 'Add application'}
      onCancel={handleClose}
      footer={null}
      width={640}
      destroyOnHidden
    >
      <Spin spinning={parsing} description="Extracting job details with AI...">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={isEdit ? toFormValues(application) : { skillsRequired: [] }}
          requiredMark="optional"
        >
          <Form.Item label={isEdit ? 'Job link' : 'Job link (optional — paste to auto-fill)'}>
            <Space.Compact style={{ width: '100%' }}>
              <Form.Item name="sourceUrl" noStyle>
                <Input placeholder="https://jobs.example.com/..." />
              </Form.Item>
              {isEdit && application.sourceUrl ? (
                <Button href={application.sourceUrl} target="_blank" rel="noopener noreferrer" icon={<LinkOutlined />}>
                  Open
                </Button>
              ) : (
                <Button icon={<LinkOutlined />} onClick={handleParseUrl} loading={parsing}>
                  Auto-fill
                </Button>
              )}
            </Space.Compact>
          </Form.Item>

          {usedFallback && (
            <Alert
              type="warning"
              showIcon
              title="Auto-extract didn't work for this URL"
              description="Some sites (LinkedIn, Workday, Indeed) block automated parsing. Fill in the fields below manually."
              style={{ marginBottom: 16 }}
            />
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', columnGap: 16 }}>
            <Form.Item name="company" label="Company" rules={[{ required: true, whitespace: true, message: 'Company is required' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="role" label="Role" rules={[{ required: true, whitespace: true, message: 'Role is required' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="location" label="Location">
              <Input placeholder="e.g. Remote, San Francisco" />
            </Form.Item>
            <Form.Item name="experienceRequired" label="Experience required">
              <Input placeholder="e.g. 3-5 years, Entry level" />
            </Form.Item>
          </div>

          {isEdit && (
            <Form.Item name="status" label="Stage">
              <Select options={STATUS_OPTIONS} />
            </Form.Item>
          )}

          <Form.Item name="skillsRequired" label="Skills required" tooltip="Type a skill and press Enter to add it">
            <Select mode="tags" placeholder="e.g. React, SQL" tokenSeparators={[',']} open={false} suffixIcon={null} />
          </Form.Item>

          <Form.Item name="description" label="Description / notes">
            <Input.TextArea autoSize={{ minRows: 3, maxRows: 10 }} />
          </Form.Item>

          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              {isEdit ? 'Save changes' : 'Add application'}
            </Button>
          </Space>
        </Form>
      </Spin>
    </Modal>
  );
};
