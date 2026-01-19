import { useSelector, useDispatch } from 'react-redux';
import { removeNotification } from '../../store/slices/notificationSlice';
import Toast from './Toast';
import './ToastContainer.css';

export default function ToastContainer() {
    const dispatch = useDispatch();
    const notifications = useSelector((state) => state.notification.notifications);

    return (
        <div className="toast-container-fixed">
            {notifications.map((notification) => (
                <Toast
                    key={notification.id}
                    {...notification}
                    onDismiss={(id) => dispatch(removeNotification(id))}
                />
            ))}
        </div>
    );
}
