import React from 'react';
import { Text, TextStyle } from 'react-native';
import { C } from '../theme/tokens';

export function Label({
  children,
  tone,
  style,
}: {
  children: React.ReactNode;
  tone?: 'warm';
  style?: TextStyle;
}) {
  return (
    <Text
      style={[
        {
          fontSize: 10,
          letterSpacing: 1.4,
          color: tone === 'warm' ? C.warmHeading : C.keshizumi,
          fontWeight: '500',
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
