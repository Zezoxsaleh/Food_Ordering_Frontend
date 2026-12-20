import '@testing-library/jest-dom/vitest';
import { TextEncoder, TextDecoder } from 'util';

// react-router v7 expects TextEncoder/TextDecoder in the test environment.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
