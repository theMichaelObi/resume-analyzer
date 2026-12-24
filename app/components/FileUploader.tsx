import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { formatFileSize } from "~/lib/utils";

interface FileUplaoderProps {
    onFileSelect?: (file: File | null) => void;
}

const FileUploader = ({ onFileSelect }: FileUplaoderProps) => {

    const maxFileSize = 20 * 1024 * 1024; // 20MB

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0] || null;
        onFileSelect?.(file);
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
        onDrop,
        multiple: false,
        accept: { "application/pdf": [".pdf"] },
        maxSize: 20 * 1024 * 1024, // 20MB
    });

    const file = acceptedFiles[0] || null;

    return (
        <div className="w-full gradient-border" >
            <div {...getRootProps()}>
                <input {...getInputProps()} />
                <div className="space-y-4 cursor-pointer">
                    <div className="flex mx-auto w-16 h-16 items-center justify-center">
                        <img src="/icons/info.svg" alt="upload" className="size-20" />
                    </div>

                    {file ? (
                        <div className="flex items-center space-x-3">
                            <img src="images/pdf.png" alt="pdf" className="size-10" />
                            <div>
                                <p className="text-lg text-gray-700 font-medium truncate">
                                    {file.name}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {formatFileSize(file.size)}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <p className="text-lg text-gray-500">
                                <span className="font-semibold">Click to Uplaod</span> or drag and drop.
                            </p>
                            <p className="text-lg text-gray-500">PDF: (max: {formatFileSize(maxFileSize)})</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default FileUploader

