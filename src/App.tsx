import React from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/appContextStore';
import { AppShell } from './components/layout/AppShell';
import { SignInModal } from './components/auth/SignInModal';
import { SummaryView } from './components/dashboard/SummaryView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { UnifiedInboxView } from './components/inbox/UnifiedInboxView';
import { ContentCalendar } from './components/calendar/ContentCalendar';
import { UnifiedPublisher } from './components/publisher/UnifiedPublisher';
import { YouTubeStudioView } from './components/platforms/YouTubeStudioView';
import { MetaSuiteView } from './components/platforms/MetaSuiteView';
import { PlatformWorkspaceView } from './components/platforms/PlatformWorkspaceView';
import { WebsitesView } from './components/platforms/WebsitesView';
import { AIStudioView } from './components/studio/AIStudioView';
import { SmartLinksView } from './components/smartlinks/SmartLinksView';
import { AdsManagerView } from './components/ads/AdsManagerView';
import { ConnectionsView } from './components/settings/ConnectionsView';
import { SettingsView } from './components/settings/SettingsView';
import { ToastContainer } from './components/ui/ToastContainer';

const ActiveView: React.FC = () => {
  const { activeTab, activePlatform } = useApp();

  switch (activeTab) {
    case 'summary':
      return <SummaryView />;
    case 'analytics':
      return <AnalyticsView />;
    case 'inbox':
      return <UnifiedInboxView />;
    case 'planning':
      return <ContentCalendar />;
    case 'publisher':
      return <UnifiedPublisher />;
    case 'youtube':
      return <YouTubeStudioView />;
    case 'meta':
      return <MetaSuiteView />;
    case 'platform':
      return <PlatformWorkspaceView key={activePlatform} platform={activePlatform} />;
    case 'websites':
      return <WebsitesView />;
    case 'ai_studio':
      return <AIStudioView />;
    case 'smartlinks':
      return <SmartLinksView />;
    case 'ads':
      return <AdsManagerView />;
    case 'connections':
      return <ConnectionsView />;
    case 'settings':
      return <SettingsView />;
  }
};

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveView />
      </AppShell>
      <SignInModal />
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
