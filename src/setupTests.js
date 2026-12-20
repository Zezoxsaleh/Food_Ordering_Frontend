import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// react-router v7 expects TextEncoder/TextDecoder, which the CRA Jest
// environment does not provide.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
