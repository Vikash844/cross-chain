import React from 'react';
import type { Web3ContextType } from '../types';
import { Web3Context } from '../context/Web3ContextDef';

export function useWeb3(): Web3ContextType {
  const context = React.useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
}
