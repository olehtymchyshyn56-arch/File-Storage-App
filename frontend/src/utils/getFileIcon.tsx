import React from 'react';
import { 
  FileText, 
  Image, 
  Video, 
  Music, 
  Archive, 
  File, 
  FileCode,
  Table
} from 'lucide-react';

export function getFileIcon(mimetype: string, size: number = 20): React.ReactElement {
  const iconProps = { size, className: 'text-gray-500' };

  if (mimetype.startsWith('image/')) {
    return <Image {...iconProps} className="text-green-500" />;
  }
  
  if (mimetype.startsWith('video/')) {
    return <Video {...iconProps} className="text-blue-500" />;
  }
  
  if (mimetype.startsWith('audio/')) {
    return <Music {...iconProps} className="text-purple-500" />;
  }
  
  if (mimetype.includes('zip') || mimetype.includes('rar') || mimetype.includes('7z')) {
    return <Archive {...iconProps} className="text-orange-500" />;
  }
  
  if (mimetype.includes('pdf')) {
    return <FileText {...iconProps} className="text-red-500" />;
  }
  
  if (mimetype.includes('spreadsheet') || mimetype.includes('excel')) {
    return <Table {...iconProps} className="text-green-600" />;
  }
  
  if (mimetype.includes('text/') || mimetype.includes('document')) {
    return <FileText {...iconProps} className="text-blue-600" />;
  }
  
  if (mimetype.includes('code') || mimetype.includes('javascript') || mimetype.includes('json')) {
    return <FileCode {...iconProps} className="text-yellow-500" />;
  }
  
  return <File {...iconProps} />;
}

export function getFileTypeColor(mimetype: string): string {
  if (mimetype.startsWith('image/')) return 'text-green-500';
  if (mimetype.startsWith('video/')) return 'text-blue-500';
  if (mimetype.startsWith('audio/')) return 'text-purple-500';
  if (mimetype.includes('zip') || mimetype.includes('rar')) return 'text-orange-500';
  if (mimetype.includes('pdf')) return 'text-red-500';
  if (mimetype.includes('spreadsheet')) return 'text-green-600';
  if (mimetype.includes('text/') || mimetype.includes('document')) return 'text-blue-600';
  if (mimetype.includes('code')) return 'text-yellow-500';
  return 'text-gray-500';
}
