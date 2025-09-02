"use client";
import React, { useState } from "react";
import { Button, Form, Input, message, Modal } from "antd";
import { useWriteNotificationsMutation } from "@/redux/api/notificationApi";

const SendNotificationToUser: React.FC<{ userId: string; trigger: React.ReactNode }> = ({ userId, trigger }) => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const [sendNotification, { isLoading }] = useWriteNotificationsMutation();

  const onFinish = async (values: { title: string; message: string }) => {
    try {
      await sendNotification({ ...values, userId }).unwrap();
      message.success("Notification sent!");
      setOpen(false);
      form.resetFields();
    } catch (err) {
      message.error("Failed to send notification.");
    }
  };

  return (
    <>
      <span onClick={() => setOpen(true)}>{trigger}</span>
      <Modal
        open={open}
        title="Send Notification"
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="title" label="Title" rules={[{ required: true, message: "Please enter a title" }]}> 
            <Input placeholder="Enter notification title..." />
          </Form.Item>
          <Form.Item name="message" label="Message" rules={[{ required: true, message: "Please enter a message" }]}> 
            <Input.TextArea rows={3} placeholder="Enter your notification message..." />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isLoading} block>
              Send
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default SendNotificationToUser;
