// App.tsx
import React, { useEffect } from 'react';
import AppNavigator from './android/app/src/AppNavigator';
import { createTables } from './android/app/src/database/Database';

const App: React.FC = () => {
  useEffect(() => {
    createTables();
  }, []);

  return <AppNavigator />;
};

export default App;
