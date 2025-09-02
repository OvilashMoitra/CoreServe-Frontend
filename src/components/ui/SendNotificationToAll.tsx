"use client";
import React, { useState } from "react";
import { Button, Form, Input, message } from "antd";
import { useAllUserNotificationsMutation } from "@/redux/api/notificationApi";

const SendNotificationToAll: React.FC = () => {
  const [form] = Form.useForm();
  const [sendNotification, { isLoading }] = useAllUserNotificationsMutation();

  const onFinish = async (values: { title: string; message: string }) => {
    try {
      await sendNotification({ title: values.title, message: values.message }).unwrap();
      message.success("Notification sent to all users!");
      form.resetFields();
    } catch (err) {
      message.error("Failed to send notification.");
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow mb-8 max-w-xl mx-auto">
      <h2 className="text-lg font-semibold mb-4">Send Notification to All Users</h2>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="title" label="Title" rules={[{ required: true, message: "Please enter a title" }]}> 
          <Input placeholder="Enter notification title..." />
        </Form.Item>
        <Form.Item name="message" label="Notification Message" rules={[{ required: true, message: "Please enter a message" }]}> 
          <Input.TextArea rows={3} placeholder="Enter your notification message..." />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={isLoading}>
            Send Notification
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default SendNotificationToAll;
