import React from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/appContextStore';
import { AppShell } from './components/layout/AppShell';
import { UnifiedDashboard } from './components/dashboard/UnifiedDashboard';
import { UnifiedPublisher } from './components/publisher/UnifiedPublisher';
import { ContentCalendar } from './components/calendar/ContentCalendar';
import { AIStudioView } from './components/studio/AIStudioView';
import { SettingsConnectionsView } from './components/settings/SettingsConnectionsView';
import { ToastContainer } from './components/ui/ToastContainer';

const ActiveView: React.FC = () => {
  const { activeTab } = useApp();

  switch (activeTab) {
    case 'dashboard':
      return <UnifiedDashboard />;
    case 'publisher':
      return <UnifiedPublisher />;
    case 'calendar':
      return <ContentCalendar />;
    case 'ai_studio':
      return <AIStudioView />;
    case 'settings':
      return <SettingsConnectionsView />;
  }
};

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveView />
      </AppShell>
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
