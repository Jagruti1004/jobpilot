import { useEffect, useState } from 'react';
import { Button, Card, Alert, Tag, Row, Col, Skeleton, Typography, Progress, Empty } from 'antd';
import {
  ThunderboltOutlined,
  ReloadOutlined,
  RiseOutlined,
  AimOutlined,
  WarningOutlined,
  BulbOutlined,
  CalendarOutlined,
  CheckCircleFilled,
  ExclamationCircleFilled,
  SendOutlined,
  PhoneOutlined,
  PercentageOutlined,
  CloseCircleFilled,
  InfoCircleFilled,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { analysisApi } from '../api/analysis.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { BRAND } from '../theme.js';

// Verdict → status color + icon (status is never conveyed by color alone)
const VERDICTS = {
  Excellent: { color: 'success', icon: <CheckCircleFilled /> },
  Healthy: { color: 'processing', icon: <CheckCircleFilled /> },
  'Needs work': { color: 'warning', icon: <ExclamationCircleFilled /> },
  Critical: { color: 'error', icon: <CloseCircleFilled /> },
};
const PRIORITY = { High: 'error', Medium: 'warning', Low: 'default' };

// Callback-rate meter: fill severity by threshold, track is a lighter step of the same hue
const rateMeter = (rate) => {
  if (rate >= 0.15) return { fill: '#16a34a', track: '#dcfce7' };
  if (rate >= 0.05) return { fill: '#d97706', track: '#fef3c7' };
  return { fill: '#dc2626', track: '#fee2e2' };
};

const timeAgo = (date) => {
  const mins = Math.round((Date.now() - new Date(date)) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return new Date(date).toLocaleDateString(undefined, { dateStyle: 'medium' });
};

const SectionTitle = ({ icon, children }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
    <span style={{ color: BRAND.primary }}>{icon}</span>
    {children}
  </span>
);

const StatTile = ({ icon, label, value, hint, children }) => (
  <Card className="soft-card" style={{ height: '100%' }} styles={{ body: { padding: 20 } }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b7280', fontSize: 13, fontWeight: 500 }}>
      <span
        style={{ display: 'inline-grid', placeItems: 'center', width: 28, height: 28, borderRadius: 8, background: '#eef2ff', color: BRAND.primary }}
      >
        {icon}
      </span>
      {label}
    </div>
    <div style={{ fontSize: 30, fontWeight: 650, letterSpacing: -0.8, marginTop: 10, color: '#111827', lineHeight: 1.1 }}>{value}</div>
    {hint && <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 4 }}>{hint}</div>}
    {children}
  </Card>
);

const BulletList = ({ items, icon, color }) => (
  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', lineHeight: 1.5 }}>
        <span style={{ color, marginTop: 2 }}>{icon}</span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const ReportSkeleton = () => (
  <div style={{ display: 'grid', gap: 20 }}>
    <Row gutter={[20, 20]}>
      {[0, 1, 2].map((i) => (
        <Col key={i} xs={24} md={8}>
          <Card className="soft-card">
            <Skeleton active title={false} paragraph={{ rows: 2 }} />
          </Card>
        </Col>
      ))}
    </Row>
    <Card className="soft-card">
      <Skeleton active paragraph={{ rows: 4 }} />
    </Card>
  </div>
);

export const AnalysisPage = () => {
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  // Fetch cached analysis on mount
  useEffect(() => {
    analysisApi
      .get()
      .then(setAnalysis)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      setAnalysis(await analysisApi.generate());
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate analysis');
    } finally {
      setGenerating(false);
    }
  };

  const report = analysis?.report;
  const rate = analysis?.callbackRate || 0;
  const meter = rateMeter(rate);
  const verdict = report?.callbackHealth?.verdict;
  const verdictStyle = VERDICTS[verdict] ?? { color: 'default', icon: <InfoCircleFilled /> };

  return (
    <div style={{ maxWidth: 1200 }}>
      <PageHeader
        title="Analysis"
        subtitle={
          analysis
            ? `AI review of your search · Generated ${timeAgo(analysis.updatedAt)}`
            : 'An AI review of your applications and resume, with a plan for the week.'
        }
        actions={
          <Button
            type={analysis ? 'default' : 'primary'}
            icon={analysis ? <ReloadOutlined /> : <ThunderboltOutlined />}
            loading={generating}
            onClick={handleGenerate}
            disabled={loading}
          >
            {generating ? 'Analysing…' : analysis ? 'Regenerate' : 'Generate analysis'}
          </Button>
        }
      />

      {error && (
        <Alert
          type="warning"
          showIcon
          title="Couldn't generate analysis"
          description={error}
          closable
          onClose={() => setError(null)}
          style={{ marginBottom: 20 }}
        />
      )}

      {loading || generating ? (
        <>
          {generating && (
            <Alert type="info" showIcon title="Analysing your job search with AI — this usually takes 5–10 seconds." style={{ marginBottom: 20 }} />
          )}
          <ReportSkeleton />
        </>
      ) : !analysis || !report ? (
        <Card className="soft-card" style={{ textAlign: 'center', padding: '32px 16px' }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div style={{ maxWidth: 420, margin: '0 auto' }}>
                <Typography.Title level={5} style={{ marginBottom: 6 }}>
                  No analysis yet
                </Typography.Title>
                <Typography.Text type="secondary">
                  Upload your resume and add at least 3 applications, then generate a report to see your callback health,
                  skill gaps and a 7-day plan.
                </Typography.Text>
              </div>
            }
          >
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button onClick={() => navigate('/resume')}>Upload resume</Button>
              <Button type="primary" icon={<ThunderboltOutlined />} onClick={handleGenerate}>
                Generate analysis
              </Button>
            </div>
          </Empty>
        </Card>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {report._mock && (
            <Alert
              type="warning"
              showIcon
              title="AI is unavailable"
              description="The numbers below are accurate, but the coaching sections are empty. Try regenerating in a moment."
            />
          )}

          {/* KPI tiles */}
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12} lg={8}>
              <StatTile icon={<SendOutlined />} label="Applications sent" value={analysis.totalApplied || 0} hint="Moved past Saved" />
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <StatTile icon={<PhoneOutlined />} label="Callbacks" value={analysis.totalCallbacks || 0} hint="In contact, interviewing or offer" />
            </Col>
            <Col xs={24} lg={8}>
              <StatTile icon={<PercentageOutlined />} label="Callback rate" value={`${(rate * 100).toFixed(1)}%`}>
                <Progress
                  percent={Math.min(100, Math.round(rate * 100))}
                  showInfo={false}
                  strokeColor={meter.fill}
                  railColor={meter.track}
                  size={['100%', 8]}
                  style={{ margin: '10px 0 0' }}
                  aria-label={`Callback rate ${(rate * 100).toFixed(1)} percent`}
                />
                <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 4 }}>15%+ is a healthy rate</div>
              </StatTile>
            </Col>
          </Row>

          {/* Callback health */}
          {report.callbackHealth && (
            <Card className="soft-card" title={<SectionTitle icon={<RiseOutlined />}>Callback health</SectionTitle>}>
              <Tag color={verdictStyle.color} icon={verdictStyle.icon} style={{ fontSize: 13, padding: '3px 10px', marginBottom: 12 }}>
                {verdict || 'Unknown'}
              </Tag>
              <Typography.Paragraph style={{ margin: 0, fontSize: 15, lineHeight: 1.65 }}>{report.callbackHealth.summary}</Typography.Paragraph>
            </Card>
          )}

          {/* Resume vs job match */}
          {report.resumeJobMatch && (
            <Card className="soft-card" title={<SectionTitle icon={<AimOutlined />}>Resume vs job match</SectionTitle>}>
              {report.resumeJobMatch.summary && (
                <Typography.Paragraph style={{ fontSize: 15, lineHeight: 1.65 }}>{report.resumeJobMatch.summary}</Typography.Paragraph>
              )}
              <Row gutter={[24, 20]}>
                <Col xs={24} md={12}>
                  <Typography.Text strong style={{ display: 'block', marginBottom: 10 }}>
                    Strengths
                  </Typography.Text>
                  {report.resumeJobMatch.strengths?.length ? (
                    <BulletList items={report.resumeJobMatch.strengths} icon={<CheckCircleFilled />} color="#16a34a" />
                  ) : (
                    <Typography.Text type="secondary">None identified</Typography.Text>
                  )}
                </Col>
                <Col xs={24} md={12}>
                  <Typography.Text strong style={{ display: 'block', marginBottom: 10 }}>
                    Gaps
                  </Typography.Text>
                  {report.resumeJobMatch.gaps?.length ? (
                    <BulletList items={report.resumeJobMatch.gaps} icon={<ExclamationCircleFilled />} color="#d97706" />
                  ) : (
                    <Typography.Text type="secondary">None identified</Typography.Text>
                  )}
                </Col>
              </Row>
            </Card>
          )}

          <Row gutter={[20, 20]}>
            {/* Missing skills */}
            {report.missingSkills?.length > 0 && (
              <Col xs={24} lg={12}>
                <Card className="soft-card" style={{ height: '100%' }} title={<SectionTitle icon={<WarningOutlined />}>Missing skills</SectionTitle>}>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {report.missingSkills.map((s, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Typography.Text strong style={{ flex: 1 }}>
                          {s.skill}
                        </Typography.Text>
                        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                          in {s.frequency} job{s.frequency === 1 ? '' : 's'}
                        </Typography.Text>
                        <Tag color={PRIORITY[s.priority] || 'default'} style={{ margin: 0, minWidth: 64, textAlign: 'center' }}>
                          {s.priority}
                        </Tag>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>
            )}

            {/* Best-fit roles */}
            {report.bestFitRoleTypes?.length > 0 && (
              <Col xs={24} lg={12}>
                <Card className="soft-card" style={{ height: '100%' }} title={<SectionTitle icon={<AimOutlined />}>Best-fit roles</SectionTitle>}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {report.bestFitRoleTypes.map((r, i) => (
                      <Tag key={i} bordered={false} style={{ margin: 0, fontSize: 13, padding: '4px 12px', background: '#eef2ff', color: BRAND.primaryDark }}>
                        {r}
                      </Tag>
                    ))}
                  </div>
                </Card>
              </Col>
            )}

            {/* Pattern issues */}
            {report.applicationPatternIssues?.length > 0 && (
              <Col xs={24} lg={12}>
                <Card className="soft-card" style={{ height: '100%' }} title={<SectionTitle icon={<WarningOutlined />}>Application pattern issues</SectionTitle>}>
                  <BulletList items={report.applicationPatternIssues} icon={<ExclamationCircleFilled />} color="#d97706" />
                </Card>
              </Col>
            )}

            {/* Profile signals */}
            {report.missingProfileSignals?.length > 0 && (
              <Col xs={24} lg={12}>
                <Card className="soft-card" style={{ height: '100%' }} title={<SectionTitle icon={<BulbOutlined />}>Missing profile signals</SectionTitle>}>
                  <BulletList items={report.missingProfileSignals} icon={<BulbOutlined />} color={BRAND.primary} />
                </Card>
              </Col>
            )}
          </Row>

          {/* 7-day plan */}
          {report.sevenDayActionPlan?.length > 0 && (
            <Card className="soft-card" title={<SectionTitle icon={<CalendarOutlined />}>Your 7-day plan</SectionTitle>}>
              <div style={{ display: 'grid', gap: 12 }}>
                {report.sevenDayActionPlan.map((d, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div
                      style={{
                        flex: '0 0 52px',
                        textAlign: 'center',
                        borderRadius: 10,
                        background: '#eef2ff',
                        color: BRAND.primaryDark,
                        padding: '6px 0',
                        lineHeight: 1.1,
                      }}
                    >
                      <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Day</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>{d.day}</div>
                    </div>
                    <div style={{ paddingTop: 2 }}>
                      <Typography.Text strong style={{ display: 'block' }}>
                        {d.action}
                      </Typography.Text>
                      {d.rationale && (
                        <Typography.Text type="secondary" style={{ fontSize: 13.5 }}>
                          {d.rationale}
                        </Typography.Text>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
