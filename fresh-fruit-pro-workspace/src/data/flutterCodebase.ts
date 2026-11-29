import { FLUTTER_CORE_FILES, FlutterFileEntry } from './flutterCoreFiles';
import { FLUTTER_FEATURE_FILES } from './flutterFeatureFiles';

export type { FlutterFileEntry };

export const FLUTTER_CODEBASE_FILES: FlutterFileEntry[] = [
  ...FLUTTER_CORE_FILES,
  ...FLUTTER_FEATURE_FILES,
];
