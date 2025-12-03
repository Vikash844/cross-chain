import React from 'react';
import type { Web3ContextType } from '../types';

export const Web3Context = React.createContext<Web3ContextType | undefined>(undefined);
