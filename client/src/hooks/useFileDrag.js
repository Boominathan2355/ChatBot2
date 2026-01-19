import { useState, useCallback, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setDragging } from '../store/slices/fileSlice';

export default function useFileDrag() {
    const dispatch = useDispatch();
    const [dragCounter, setDragCounter] = useState(0);

    const handleDragEnter = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragCounter((prev) => {
            const newCount = prev + 1;
            if (newCount === 1) dispatch(setDragging(true));
            return newCount;
        });
    }, [dispatch]);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragCounter((prev) => {
            const newCount = prev - 1;
            if (newCount === 0) dispatch(setDragging(false));
            return newCount;
        });
    }, [dispatch]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragCounter(0);
        dispatch(setDragging(false));

        // Return files for processing by component
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            return Array.from(e.dataTransfer.files);
        }
        return null;
    }, [dispatch]);

    return {
        dragListeners: {
            onDragEnter: handleDragEnter,
            onDragLeave: handleDragLeave,
            onDragOver: handleDragOver,
            onDrop: handleDrop
        }
    };
}
