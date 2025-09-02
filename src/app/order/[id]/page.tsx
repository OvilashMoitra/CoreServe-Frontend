"use client"
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, Descriptions, Tag, Button, Timeline, Divider, Spin, message, Rate, Input } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, DollarOutlined, UserOutlined, CalendarOutlined, FileTextOutlined } from '@ant-design/icons';
import moment from 'moment';
import Link from 'next/link';

import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import { useGetUserOrdersQuery } from '@/redux/api/orderApi';
import { useCreateReviewMutation, useUpdateReviewMutation } from '@/redux/api/reviewApi';
import { localStorageHelper } from '@/helper/credential';

const { TextArea } = Input;

interface OrderDetail {
  id: string;
  service: {
    id: string;
    serviceName: string;
    description: string;
    price: number;
    idealFor: string;
    features: string[];
  };
  status: 'PENDING' | 'PROCESSING' | 'DONE' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  updatedAt: string;
  review: Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
  }>;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'PENDING':
      return 'orange';
    case 'PROCESSING':
      return 'blue';
    case 'DONE':
      return 'green';
    case 'CANCELLED':
      return 'red';
    case 'PAID':
      return 'green';
    case 'FAILED':
      return 'red';
    case 'REFUNDED':
      return 'purple';
    default:
      return 'gray';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'PENDING':
      return <ClockCircleOutlined />;
    case 'PROCESSING':
      return <ClockCircleOutlined />;
    case 'DONE':
      return <CheckCircleOutlined />;
    case 'CANCELLED':
      return <ExclamationCircleOutlined />;
    case 'PAID':
      return <CheckCircleOutlined />;
    case 'FAILED':
      return <ExclamationCircleOutlined />;
    case 'REFUNDED':
      return <ExclamationCircleOutlined />;
    default:
      return <ClockCircleOutlined />;
  }
};

const OrderDetailPage = () => {
  const params = useParams();
  const orderId = params.id as string;
    const userInfo = localStorageHelper.getUserInfo();
    console.log({userInfo})
  
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [isUpdateReviewModalVisible, setIsUpdateReviewModalVisible] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string>('');

  const { data: ordersData, isLoading } = useGetUserOrdersQuery(userInfo?.data?._id);
  const [createReview] = useCreateReviewMutation();
    const [updateReview] = useUpdateReviewMutation();
    
    console.log({ordersData})

  // Find the specific order by ID
  const orderDetail = ordersData?.success 
    ? ordersData.data.find((order: OrderDetail) => order?.id === orderId)
    : null;

  const handleCreateReview = async () => {
    try {
      await createReview({
        serviceId: orderDetail?.service?.id,
        orderID: orderId,
        rating,
        comment
      }).unwrap();
      
      message.success('Review submitted successfully!');
      setIsReviewModalVisible(false);
      setRating(5);
      setComment('');
    } catch (error) {
      message.error('Failed to submit review');
    }
  };

    // ! review
  const handleUpdateReview = async () => {
    try {
      await updateReview({
        id: selectedReviewId,
        rating,
        comment
      }).unwrap();
      
      message.success('Review updated successfully!');
      setIsUpdateReviewModalVisible(false);
      setRating(5);
      setComment('');
    } catch (error) {
      message.error('Failed to update review');
    }
  };

  const showReviewModal = () => {
    setIsReviewModalVisible(true);
  };

  const showUpdateReviewModal = (reviewId: string, currentRating: number, currentComment: string) => {
    setSelectedReviewId(reviewId);
    setRating(currentRating);
    setComment(currentComment);
    setIsUpdateReviewModalVisible(true);
  };

  if (isLoading) {
    return (
      <div className='bg-slate-900 min-h-screen'>
        <div className="bg-gradient-to-b from-violet-600/[.15] via-transparent">
          <Navbar />
          <div className="flex justify-center items-center min-h-screen">
            <Spin size="large" />
          </div>
          <Footer />
        </div>
      </div>
    );
  }
    
  console.log({ orderDetail},187)

  if (!orderDetail) {
    return (
      <div className='bg-slate-900 min-h-screen'>
        <div className="bg-gradient-to-b from-violet-600/[.15] via-transparent">
          <Navbar />
          <div className="flex justify-center items-center min-h-screen">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white mb-4">Order Not Found</h1>
              <p className="text-gray-300 mb-6">The order you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.</p>
              <Link href="/order">
                <Button type="primary" size="large">
                  Back to Orders
                </Button>
              </Link>
            </div>
          </div>
          <Footer />
        </div>
      </div>
    );
  }
    


  return (
    <div className='bg-slate-900 min-h-screen'>
      <div className="bg-gradient-to-b from-violet-600/[.15] via-transparent">
        <Navbar />
        
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Order Details</h1>
                <p className="text-gray-300">Order ID: {orderDetail.data?.id}</p>
              </div>
              <Link href="/order">
                <Button type="default" size="large">
                  Back to Orders
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Order Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Service Details Card */}
              <Card 
                title={
                  <div className="flex items-center">
                    <FileTextOutlined className="mr-2" />
                    <span>Service Details</span>
                  </div>
                }
                className="bg-white/10 border-white/20 text-white"
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {orderDetail.service.serviceName}
                    </h3>
                    <p className="text-gray-300 mb-4">
                      {orderDetail.service.description}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-400 text-sm">Ideal For</p>
                      <p className="text-white font-medium">{orderDetail.service.idealFor}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Price</p>
                      <p className="text-green-400 font-bold text-lg">${orderDetail.service.price}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-gray-400 text-sm mb-2">Features</p>
                    <ul className="space-y-1">
                                           {orderDetail.service.features?.map((feature: string, index: number) => (
                       <li key={index} className="flex items-center text-white">
                         <CheckCircleOutlined className="text-green-400 mr-2" />
                         {feature}
                       </li>
                     ))}
                    </ul>
                  </div>
                </div>
              </Card>

              {/* Order Status Timeline */}
              <Card 
                title={
                  <div className="flex items-center">
                    <ClockCircleOutlined className="mr-2" />
                    <span>Order Timeline</span>
                  </div>
                }
                className="bg-white/10 border-white/20 text-white"
              >
                <Timeline
                  items={[
                    {
                      color: 'green',
                      children: (
                        <div>
                          <p className="text-white font-medium">Order Created</p>
                          <p className="text-gray-300 text-sm">
                            {moment(orderDetail.createdAt).format('MMMM Do YYYY, h:mm a')}
                          </p>
                        </div>
                      ),
                    },
                    {
                      color: orderDetail.status === 'PENDING' ? 'orange' : 
                             orderDetail.status === 'PROCESSING' ? 'blue' : 
                             orderDetail.status === 'DONE' ? 'green' : 'red',
                      children: (
                        <div>
                          <p className="text-white font-medium">Order Status: {orderDetail.status}</p>
                          <p className="text-gray-300 text-sm">
                            {moment(orderDetail.updatedAt).format('MMMM Do YYYY, h:mm a')}
                          </p>
                        </div>
                      ),
                    },
                    {
                      color: orderDetail.paymentStatus === 'PAID' ? 'green' : 
                             orderDetail.paymentStatus === 'FAILED' ? 'red' : 
                             orderDetail.paymentStatus === 'REFUNDED' ? 'purple' : 'orange',
                      children: (
                        <div>
                          <p className="text-white font-medium">Payment Status: {orderDetail.paymentStatus}</p>
                        </div>
                      ),
                    },
                  ]}
                />
              </Card>

              {/* Review Section */}
              {orderDetail.review && orderDetail.review.length > 0 ? (
                <Card 
                  title={
                    <div className="flex items-center">
                      <UserOutlined className="mr-2" />
                      <span>Your Review</span>
                    </div>
                  }
                  className="bg-white/10 border-white/20 text-white"
                >
                  <div className="space-y-4">
                                         {orderDetail.review.map((review: any) => (
                       <div key={review.id} className="border border-white/20 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <Rate disabled defaultValue={review.rating} />
                          <span className="text-gray-300 text-sm">
                            {moment(review.updatedAt).format('MMMM Do YYYY')}
                          </span>
                        </div>
                        <p className="text-white">{review.comment}</p>
                        <Button 
                          type="link" 
                          onClick={() => showUpdateReviewModal(review.id, review.rating, review.comment)}
                          className="mt-2 p-0"
                        >
                          Edit Review
                        </Button>
                      </div>
                    ))}
                  </div>
                </Card>
              ) : (
                <Card 
                  title={
                    <div className="flex items-center">
                      <UserOutlined className="mr-2" />
                      <span>Review This Service</span>
                    </div>
                  }
                  className="bg-white/10 border-white/20 text-white"
                >
                  <p className="text-gray-300 mb-4">
                    Share your experience with this service to help others make informed decisions.
                  </p>
                  <Button type="primary" onClick={showReviewModal}>
                    Write a Review
                  </Button>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Order Summary */}
              <Card 
                title={
                  <div className="flex items-center">
                    <DollarOutlined className="mr-2" />
                    <span>Order Summary</span>
                  </div>
                }
                className="bg-white/10 border-white/20 text-white"
              >
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Order ID" className="text-gray-300">
                    <span className="text-white">{orderDetail.id}</span>
                  </Descriptions.Item>
                  <Descriptions.Item label="Service" className="text-gray-300">
                    <span className="text-white">{orderDetail.service.serviceName}</span>
                  </Descriptions.Item>
                  <Descriptions.Item label="Price" className="text-gray-300">
                    <span className="text-green-400 font-bold">${orderDetail.service.price}</span>
                  </Descriptions.Item>
                  <Descriptions.Item label="Order Status" className="text-gray-300">
                    <Tag 
                      color={getStatusColor(orderDetail.status)}
                      icon={getStatusIcon(orderDetail.status)}
                    >
                      {orderDetail.status}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Payment Status" className="text-gray-300">
                    <Tag 
                      color={getStatusColor(orderDetail.paymentStatus)}
                      icon={getStatusIcon(orderDetail.paymentStatus)}
                    >
                      {orderDetail.paymentStatus}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Order Date" className="text-gray-300">
                    <span className="text-white">
                      {moment(orderDetail.createdAt).format('MMMM Do YYYY')}
                    </span>
                  </Descriptions.Item>
                  <Descriptions.Item label="Last Updated" className="text-gray-300">
                    <span className="text-white">
                      {moment(orderDetail.updatedAt).format('MMMM Do YYYY')}
                    </span>
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              {/* Quick Actions */}
              <Card 
                title="Quick Actions"
                className="bg-white/10 border-white/20 text-white"
              >
                <div className="space-y-3">
                  <Button 
                    type="primary" 
                    block 
                    onClick={() => window.print()}
                  >
                    Download Invoice
                  </Button>
                  <Button 
                    type="default" 
                    block
                    onClick={() => navigator.clipboard.writeText(orderDetail.id)}
                  >
                    Copy Order ID
                  </Button>
                  {orderDetail.paymentStatus === 'PAID' && orderDetail.status !== 'DONE' && (
                    <Button 
                      type="default" 
                      block
                      danger
                    >
                      Request Refund
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>

        <Footer />
      </div>

      {/* Create Review Modal */}
      <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${isReviewModalVisible ? 'block' : 'hidden'}`}>
        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              <Rate value={rating} onChange={setRating} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Comment</label>
              <TextArea 
                rows={4} 
                value={comment} 
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this service..."
              />
            </div>
            <div className="flex space-x-3">
              <Button 
                type="default" 
                onClick={() => setIsReviewModalVisible(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                type="primary" 
                onClick={handleCreateReview}
                className="flex-1"
                disabled={!comment.trim()}
              >
                Submit Review
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Update Review Modal */}
      <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${isUpdateReviewModalVisible ? 'block' : 'hidden'}`}>
        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <h3 className="text-lg font-semibold mb-4">Update Review</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              <Rate value={rating} onChange={setRating} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Comment</label>
              <TextArea 
                rows={4} 
                value={comment} 
                onChange={(e) => setComment(e.target.value)}
                placeholder="Update your review..."
              />
            </div>
            <div className="flex space-x-3">
              <Button 
                type="default" 
                onClick={() => setIsUpdateReviewModalVisible(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                type="primary" 
                onClick={handleUpdateReview}
                className="flex-1"
                disabled={!comment.trim()}
              >
                Update Review
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
