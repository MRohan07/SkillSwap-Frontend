import React, { useState, useEffect } from 'react';
import { Upload, FileText, Download, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { ClassroomFile } from '../../types';

interface ClassroomFilesProps {
  sessionId: string;
}

export const ClassroomFiles: React.FC<ClassroomFilesProps> = ({ sessionId }) => {
  const { currentUser, openReportModal, showToast } = useApp();
  const [files, setFiles] = useState<ClassroomFile[]>([]);
  const [uploadName, setUploadName] = useState('');

  const loadFiles = async () => {
    try {
      const res = await api.classes.getFiles(sessionId);
      if (res.success && res.files) {
        setFiles(res.files);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadFiles();
    const interval = setInterval(loadFiles, 3000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim() || !currentUser) return;

    const formattedName = uploadName.trim().includes('.') ? uploadName.trim() : `${uploadName.trim()}.pdf`;
    setUploadName('');

    const res = await api.classes.uploadFile(sessionId, {
      name: formattedName,
      size: '1.5 MB',
      type: 'pdf',
      url: `data:text/plain;charset=utf-8,SkillSwap%20Resource%20for%20${encodeURIComponent(formattedName)}`,
    });

    if (res.success && res.file) {
      setFiles((prev) => [res.file!, ...prev]);
      showToast({
        type: 'success',
        title: 'File Shared 📎',
        message: `${formattedName} uploaded to classroom repository.`,
      });
    }
  };

  const handleDownload = (file: ClassroomFile) => {
    const link = document.createElement('a');
    link.href = file.url || 'data:text/plain;charset=utf-8,' + encodeURIComponent(`SkillSwap Classroom Shared File: ${file.name}\nUploaded by: ${file.uploaderName}`);
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast({
      type: 'info',
      title: 'Downloading File',
      message: `Downloading ${file.name}...`,
    });
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-900">Session Shared Files & Notes</h4>
          <p className="text-[10px] text-slate-400">Classroom repository accessible to both peers</p>
        </div>
      </div>

      {/* Upload Box */}
      <form onSubmit={handleUpload} className="p-3 bg-slate-50 border-b border-slate-100 flex gap-2">
        <input
          type="text"
          value={uploadName}
          onChange={(e) => setUploadName(e.target.value)}
          placeholder="Upload file name (e.g. Session_Code.zip)..."
          className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!uploadName.trim()}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold disabled:opacity-40 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          Share
        </button>
      </form>

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {files.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            <FileText className="w-7 h-7 mx-auto text-slate-300 mb-1" />
            <p className="font-semibold text-slate-600">No files shared yet</p>
            <p className="text-[11px] mt-0.5">Share lecture slides, code snippets, or notes!</p>
          </div>
        ) : (
          files.map((file) => (
            <div
              key={file.id}
              className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition-colors flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{file.name}</p>
                  <p className="text-[10px] text-slate-400">
                    {file.size} • Uploaded by {file.uploaderName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDownload(file)}
                  className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>

                {currentUser && file.uploaderId !== currentUser.id && (
                  <button
                    onClick={() =>
                      openReportModal({
                        targetType: 'CLASS_FILE',
                        fileId: file.id,
                        filename: file.name,
                        fileUploaderId: file.uploaderId,
                        fileUploaderName: file.uploaderName,
                        classId: sessionId,
                        targetTitle: `Class File: ${file.name}`,
                      })
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Report File"
                  >
                    <ShieldAlert className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
