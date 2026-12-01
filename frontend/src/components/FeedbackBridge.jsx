import { App } from 'antd';
import { setFeedbackApi } from '../lib/feedback.js';

// Rendered inside antd's <App>; exposes theme-aware message/modal to the rest of the app
export const FeedbackBridge = () => {
  setFeedbackApi(App.useApp());
  return null;
};
