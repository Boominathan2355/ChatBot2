import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchModels, updateConfig } from '../../store/slices/modelSlice';
import { toggleTool } from '../../store/slices/toolSlice';
import ModelSelector from './ModelSelector';
import Switch from '../ui/Switch';
import { Brain, Sparkles, Globe } from 'lucide-react';
import './ChatControls.css';

import ThemeToggle from '../ui/ThemeToggle';

export default function ChatControls({ embedded }) {
    const dispatch = useDispatch();
    const { currentModel, availableModels, config, status } = useSelector((state) => state.model);
    const { tools } = useSelector((state) => state.tools);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchModels());
        }
    }, [status, dispatch]);

    const activeModel = availableModels.find(m => m.id === currentModel);
    const supportsThinking = activeModel?.capabilities?.thinking;
    const webSearchTool = tools.find(t => t.id === 'web_search');

    return (
        <div className={`chat-controls ${embedded ? 'embedded' : 'glass top-bar'}`}>
            <div className="control-left">
                <ModelSelector />
                <div className="divider-vertical"></div>

                {webSearchTool && (
                    <div className="control-item" title="Enable Web Search">
                        <Globe size={16} className={webSearchTool.enabled ? 'icon-active' : 'icon-muted'} />
                        <span className="control-label">Web</span>
                        <Switch
                            checked={webSearchTool.enabled}
                            onCheckedChange={() => dispatch(toggleTool('web_search'))}
                            aria-label="Toggle web search"
                        />
                    </div>
                )}

                {supportsThinking && (
                    <div className="control-item" title="Enable Reasoning">
                        <Brain size={16} className={config.thinking ? 'icon-active' : 'icon-muted'} />
                        <span className="control-label">Think</span>
                        <Switch
                            checked={config.thinking}
                            onCheckedChange={(val) => dispatch(updateConfig({ thinking: val }))}
                            aria-label="Toggle reasoning"
                        />
                    </div>
                )}
            </div>

            <div className="control-right">
                <div className="control-item" title="Model Temperature">
                    <Sparkles size={16} className="icon-muted" />
                    <select
                        className="mini-select"
                        value={config.temperature}
                        onChange={(e) => dispatch(updateConfig({ temperature: parseFloat(e.target.value) }))}
                    >
                        <option value={0.2}>Precise</option>
                        <option value={0.7}>Balanced</option>
                        <option value={1.0}>Creative</option>
                    </select>
                </div>
                <div className="divider-vertical"></div>
                <ThemeToggle />
            </div>
        </div>
    );
}
