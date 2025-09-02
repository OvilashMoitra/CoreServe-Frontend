import React from "react";
import { Button, List, Typography, Popconfirm, Empty } from "antd";
import { MdDelete } from "react-icons/md";

interface NotificationItem {
	id: string;
	message: string;
	read?: boolean;
	createdAt?: string;
}

interface NotificationProps {
	notifications: NotificationItem[];
	onDelete: (id: string) => void;
	onRead?: (id: string) => void;
}

const Notification: React.FC<NotificationProps> = ({ notifications, onDelete, onRead }) => {
	if (!notifications || notifications.length === 0) {
		return <Empty description="No notifications" style={{ margin: 16 }} />;
	}
	return (
		<List
			itemLayout="horizontal"
			dataSource={notifications}
			renderItem={item => (
				<List.Item
					style={{
						background: item.read ? '#f5f5f5' : '#e0e7ff',
						borderRadius: 8,
						margin: '8px 0',
						boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
					}}
					actions={[
						<Popconfirm
							title="Delete notification?"
							onConfirm={() => onDelete(item.id)}
							okText="Yes"
							cancelText="No"
							key="delete"
						>
							<Button type="text" danger icon={<MdDelete size={18} />} />
						</Popconfirm>
					]}
				>
								<div style={{ width: '100%' }} onClick={() => onRead && onRead(item.id)}>
									<List.Item.Meta
										title={<Typography.Text strong={!item.read}>{item.message}</Typography.Text>}
										description={item.createdAt && <Typography.Text type="secondary" style={{ fontSize: 12 }}>{new Date(item.createdAt).toLocaleString()}</Typography.Text>}
									/>
								</div>
				</List.Item>
			)}
			style={{ minWidth: 320, maxHeight: 400, overflowY: 'auto', padding: 8 }}
		/>
	);
};

export default Notification;
