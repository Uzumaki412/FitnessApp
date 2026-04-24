import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import OnboardingFlow from './components/OnboardingFlow';
import Dashboard from './components/Dashboard';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

function AppContent() {
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [userGoals, setUserGoals] = useState(null);
  const { isDarkMode } = useTheme();

  const handleOnboardingComplete = (goals) => {
    setUserGoals(goals);
    setOnboardingComplete(true);
    console.log('Onboarding completed with goals:', goals);
  };

  return (
    <>
      {!onboardingComplete ? (
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      ) : (
        <Dashboard userGoals={userGoals} />
      )}
      <StatusBar style={isDarkMode ? 'light' : 'auto'} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
