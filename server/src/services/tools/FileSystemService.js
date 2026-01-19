import fs from 'fs';
import path from 'path';

class FileSystemService {
    constructor(workspaceRoot = 'workspace') {
        this.workspaceRoot = path.resolve(process.cwd(), workspaceRoot);
        // Ensure workspace exists
        if (!fs.existsSync(this.workspaceRoot)) {
            fs.mkdirSync(this.workspaceRoot, { recursive: true });
        }
    }

    /**
     * Resolve and validate path to prevent traversal attacks
     */
    _resolvePath(relativePath) {
        const resolved = path.resolve(this.workspaceRoot, relativePath);
        if (!resolved.startsWith(this.workspaceRoot)) {
            throw new Error('Access denied: Path traversal detected.');
        }
        return resolved;
    }

    async listFiles(dirPath = '.') {
        const fullPath = this._resolvePath(dirPath);
        const stats = await fs.promises.stat(fullPath);
        if (!stats.isDirectory()) {
            throw new Error('Path is not a directory');
        }
        const files = await fs.promises.readdir(fullPath);
        return files; // Just names for security, or explicit stats? Names are fine.
    }

    async readFile(filePath) {
        const fullPath = this._resolvePath(filePath);
        return await fs.promises.readFile(fullPath, 'utf-8');
    }

    async writeFile(filePath, content) {
        const fullPath = this._resolvePath(filePath);
        // Ensure parent dir exists
        await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
        await fs.promises.writeFile(fullPath, content, 'utf-8');
        return { success: true, path: filePath };
    }
}

export default new FileSystemService();
