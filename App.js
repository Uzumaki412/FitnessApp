import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { useState } from 'react';
import OnboardingFlow from './components/OnboardingFlow';
import Dashboard from './components/Dashboard';

export default function App() {
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [userGoals, setUserGoals] = useState(null);

  const handleOnboardingComplete = (goals) => {
    setUserGoals(goals);
    setOnboardingComplete(true);
    // Here you would typically save the data to AsyncStorage or a backend
    console.log('Onboarding completed with goals:', goals);
  };

  return (
    <>
      {!onboardingComplete ? (
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      ) : (
        <Dashboard userGoals={userGoals} />
      )}
      <StatusBar style="auto" />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
