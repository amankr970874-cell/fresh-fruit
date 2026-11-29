import React, { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode2, FolderTree } from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import {
  ANDROID_FIREBASE_FILES,
  AndroidFileEntry,
} from '../data/androidFirebaseFiles';
import {
  FLUTTER_CODEBASE_FILES,
  FlutterFileEntry,
} from '../data/flutterCodebase';
import { JS_PROJECT_FILES, JsFileEntry } from '../data/jsProjectFiles';

const FLUTTER_LAYERS: FlutterFileEntry['layer'][] = [
  'Project & Firebase',
  'Core & Theme',
  'Auth',
  'Home & Products',
  'Cart & Orders',
  'Profile & Admin',
];

const ANDROID_LAYERS: AndroidFileEntry['layer'][] = [
  'Setup & Gradle',
  'Config & Models',
  'Repositories & Storage',
  'FCM & ViewModels',
  'Screen Integration & Rules',
];

const JS_LAYERS: JsFileEntry['layer'][] = [
  'VS Code & Config',
  'Firebase Services',
  'Screens',
  'App Entry',
];

export const FlutterCodeView: React.FC = () => {
  const { showToast } = useFreshFruit();
  const [platform, setPlatform] = useState<'javascript' | 'android' | 'flutter'>(
    'javascript',
  );
  const [selectedPath, setSelectedPath] = useState<string>(
    JS_PROJECT_FILES[0].path,
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);

  const activeFiles =
    platform === 'javascript'
      ? JS_PROJECT_FILES
      : platform === 'android'
        ? ANDROID_FIREBASE_FILES
        : FLUTTER_CODEBASE_FILES;
  const activeLayers =
    platform === 'javascript'
      ? JS_LAYERS
      : platform === 'android'
        ? ANDROID_LAYERS
        : FLUTTER_LAYERS;

  const selectedFile = useMemo(
    () =>
      activeFiles.find((f) => f.path === selectedPath) ?? activeFiles[0],
    [activeFiles, selectedPath],
  );

  const handleSwitchPlatform = (
    next: 'javascript' | 'android' | 'flutter',
  ) => {
    setPlatform(next);
    setSelectedPath(
      next === 'javascript'
        ? JS_PROJECT_FILES[0].path
        : next === 'android'
          ? ANDROID_FIREBASE_FILES[0].path
          : FLUTTER_CODEBASE_FILES[0].path,
    );
  };

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.code);
      setCopiedPath(selectedFile.path);
      showToast(`Copied ${selectedFile.path}`);
      window.setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      showToast('Unable to copy to clipboard');
    }
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const rootFolder =
        platform === 'javascript'
          ? 'fresh-fruit-pro-js-vscode'
          : platform === 'android'
            ? 'freshfruit_pro_android_firebase'
            : 'freshfruit_flutter';
      for (const file of activeFiles) {
        zip.file(`${rootFolder}/${file.path}`, file.code);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        platform === 'javascript'
          ? 'fresh-fruit-pro-js-vscode.zip'
          : platform === 'android'
            ? 'freshfruit-pro-android-firebase.zip'
            : 'freshfruit-flutter-md3.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${link.download}`);
    } catch {
      showToast('Failed to package ZIP');
    } finally {
      setIsZipping(false);
    }
  };

  const lines = useMemo(() => selectedFile.code.split('\n'), [selectedFile]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#006e1c]">
            {platform === 'javascript'
              ? 'JavaScript (ESM) · Vite · React · Tailwind CSS · Firebase Web SDK'
              : platform === 'android'
                ? 'Native Android (Kotlin) · MVVM · StateFlow · Firebase BoM 33.7.0'
                : 'Flutter 3.24+ · Material Design 3 · Riverpod · GoRouter · Firebase'}
          </p>
          <h1 className="text-3xl font-bold text-[#1b1c1c] font-display mt-1">
            {platform === 'javascript'
              ? 'Fresh Fruit Pro — JavaScript VS Code Project'
              : platform === 'android'
                ? 'Fresh Fruit Pro — Android Firebase Backend'
                : 'FreshFruit Flutter Clean Architecture'}
          </h1>
          <p className="text-sm text-[#3f4a3c] mt-1 max-w-2xl">
            {platform === 'javascript'
              ? 'Complete pure-JavaScript VS Code project with Firebase Auth (Phone OTP, Google, Email), Firestore, Storage, FCM, and all screens.'
              : platform === 'android'
                ? 'Drop-in MVVM Firebase integration (Auth, 9 Firestore collections, Storage, FCM, Admin CRUD, and hardened Security Rules) preserving 100% of existing XML layouts and UI.'
                : 'Complete production-ready Dart codebase, Firestore collections schema, RBAC security rules, FCM notifications, and screen implementations.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <div className="inline-flex p-1 rounded-full bg-[#f0eded]">
            <button
              type="button"
              onClick={() => handleSwitchPlatform('javascript')}
              className={`min-h-[40px] px-4 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                platform === 'javascript'
                  ? 'bg-[#006e1c] text-white'
                  : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
              }`}
            >
              JavaScript (VS Code)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPlatform('android')}
              className={`min-h-[40px] px-4 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                platform === 'android'
                  ? 'bg-[#006e1c] text-white'
                  : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
              }`}
            >
              Android Kotlin + Firebase
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPlatform('flutter')}
              className={`min-h-[40px] px-4 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                platform === 'flutter'
                  ? 'bg-[#006e1c] text-white'
                  : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
              }`}
            >
              Flutter MD3
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {isZipping
                ? 'Packaging ZIP...'
                : platform === 'javascript'
                  ? 'Download JS Project (.zip)'
                  : platform === 'android'
                    ? 'Download Android Firebase (.zip)'
                    : 'Download Flutter Project (.zip)'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Code Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left File Tree */}
        <aside className="lg:col-span-4 rounded-3xl bg-[#f6f3f2] p-5 space-y-5 md3-elevation-1">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1b1c1c]">
            <FolderTree className="w-4 h-4 text-[#006e1c]" />
            <span>Project Explorer ({activeFiles.length} files)</span>
          </div>

          <div className="space-y-4">
            {activeLayers.map((layer) => {
              const files = activeFiles.filter((f) => f.layer === layer);
              return (
                <div key={layer} className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#3f4a3c] px-2">
                    {layer}
                  </p>
                  <div className="space-y-1">
                    {files.map((file) => {
                      const active = file.path === selectedFile.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedPath(file.path)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2 transition-colors ${
                            active
                              ? 'bg-[#006e1c] text-white font-semibold'
                              : 'text-[#1b1c1c] hover:bg-[#eae8e7]'
                          }`}
                        >
                          <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{file.path}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Code Viewer */}
        <section className="lg:col-span-8 rounded-3xl bg-[#1b1c1c] text-[#f3f0f0] overflow-hidden md3-elevation-2">
          <div className="px-6 py-4 bg-[#262826] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-mono text-[#94f990] truncate">
                {selectedFile.path}
              </p>
              <h2 className="text-base font-semibold text-white font-display">
                {selectedFile.title}
              </h2>
              <p className="text-xs text-[#becab9] mt-0.5">
                {selectedFile.description}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyFile}
              className="min-h-[40px] px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
            >
              {copiedPath === selectedFile.path ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#94f990]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>

          <div className="overflow-x-auto max-h-[680px] overflow-y-auto p-5 text-xs font-mono leading-relaxed">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-white/5">
                    <td className="select-none pr-4 text-right text-[#6f7a6b] tabular-nums w-10 align-top">
                      {i + 1}
                    </td>
                    <td className="whitespace-pre text-[#f3f0f0]">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
