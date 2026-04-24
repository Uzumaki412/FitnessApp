import React, { createContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(
    Appearance.getColorScheme() === 'dark'
  );

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setIsDarkMode(colorScheme === 'dark');
    });

    return () => subscription.remove();
  }, []);

  const colors = {
    primary: isDarkMode ? '#66BB6A' : '#4CAF50',
    background: isDarkMode ? '#121212' : '#f5f5f5',
    surface: isDarkMode ? '#1E1E1E' : '#fff',
    text: isDarkMode ? '#E0E0E0' : '#333',
    textSecondary: isDarkMode ? '#B0B0B0' : '#666',
    border: isDarkMode ? '#333333' : '#ddd',
    error: isDarkMode ? '#EF5350' : '#F44336',
    success: isDarkMode ? '#66BB6A' : '#4CAF50',
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
