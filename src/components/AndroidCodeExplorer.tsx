import React, { useState } from 'react';
import { Code, Download, FileCode, Folder, Copy, Check, Moon } from 'lucide-react';

export const AndroidCodeExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<string>('Theme.kt');
  const [copied, setCopied] = useState(false);

  const codeFiles: Record<string, { path: string; code: string }> = {
    'Theme.kt': {
      path: 'app/src/main/java/com/arsa/app/ui/theme/Theme.kt',
      code: `package com.arsa.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Arsa Moon Theme Palette
val IndigoMoon = Color(0xFF818CF8)
val SkyGlow = Color(0xFF38BDF8)
val MidnightBackground = Color(0xFF090C15)
val MoonGlassCard = Color(0xFF121728)

private val MoonColorScheme = darkColorScheme(
    primary = SkyGlow,
    secondary = IndigoMoon,
    background = MidnightBackground,
    surface = MoonGlassCard
)

@Composable
fun ArsaMoonTheme(content: @Composable () => Unit) {
    MaterialTheme(
        colorScheme = MoonColorScheme,
        content = content
    )
}`
    },
    'Repositories.kt': {
      path: 'app/src/main/java/com/arsa/app/data/repository/Repositories.kt',
      code: `package com.arsa.app.data.repository

import com.arsa.app.data.model.Post
import com.arsa.app.data.model.User
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

class PostRepository {
    suspend fun getFeedPosts(): Flow<List<Post>> = flow {
        // Fetches posts with master critique indicators
        emit(emptyList())
    }

    suspend fun uploadArtwork(post: Post): Result<Boolean> {
        return Result.success(true)
    }
}

class UserRepository {
    suspend fun getCurrentUser(): User? {
        return User(id = "u1", username = "julian_vorence", isExpert = true)
    }
}`
    },
    'MainActivity.kt': {
      path: 'app/src/main/java/com/arsa/app/MainActivity.kt',
      code: `package com.arsa.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.arsa.app.ui.theme.ArsaMoonTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            ArsaMoonTheme {
                // Native Jetpack Compose App Interface (Moon Edition)
            }
        }
    }
}`
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(codeFiles[selectedFile].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="bg-[#121728] border border-indigo-500/20 rounded-[32px] p-6 space-y-3 moon-glow">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-sky-300">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl text-white">Native Android Kotlin Source Code</h1>
            <p className="text-xs text-slate-300/60 font-medium">Inspect Jetpack Compose & Moon Theme architecture components for Arsa Android app.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* File Tree Sidebar */}
        <div className="bg-[#121728] border border-indigo-500/20 rounded-3xl p-4 space-y-2">
          <div className="text-[10px] uppercase font-black tracking-widest text-indigo-300/60 px-2 py-1">
            Source Files
          </div>
          {Object.keys(codeFiles).map((fileName) => (
            <button
              key={fileName}
              onClick={() => setSelectedFile(fileName)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                selectedFile === fileName
                  ? 'bg-gradient-to-r from-indigo-500 to-sky-400 text-slate-950 shadow-md font-black'
                  : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileCode className="w-4 h-4 shrink-0 text-sky-300" />
              <span className="truncate">{fileName}</span>
            </button>
          ))}
        </div>

        {/* Code Preview Viewer */}
        <div className="md:col-span-3 bg-[#090C15] border border-indigo-500/20 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
          <div className="bg-[#121728] px-4 py-3 border-b border-indigo-500/20 flex items-center justify-between">
            <span className="text-xs font-mono text-sky-300/80">
              {codeFiles[selectedFile].path}
            </span>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all border border-indigo-500/20"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-sky-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="p-6 text-xs font-mono text-sky-200/90 overflow-x-auto leading-relaxed">
            <code>{codeFiles[selectedFile].code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

