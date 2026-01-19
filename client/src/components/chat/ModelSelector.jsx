import { useDispatch, useSelector } from 'react-redux';
import { setCurrentModel } from '../../store/slices/modelSlice';
import './ChatControls.css'; // Shared styles

export default function ModelSelector() {
    const dispatch = useDispatch();
    const { availableModels, currentModel } = useSelector((state) => state.model);

    // Group models by provider
    const groupedModels = availableModels.reduce((acc, model) => {
        if (!acc[model.provider]) acc[model.provider] = [];
        acc[model.provider].push(model);
        return acc;
    }, {});

    return (
        <select
            value={currentModel}
            onChange={(e) => dispatch(setCurrentModel(e.target.value))}
            className="model-select glass-panel"
        >
            {Object.entries(groupedModels).map(([provider, models]) => (
                <optgroup key={provider} label={provider}>
                    {models.map((model) => (
                        <option key={model.id} value={model.id}>
                            {model.name}
                        </option>
                    ))}
                </optgroup>
            ))}
        </select>
    );
}
