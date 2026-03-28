import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title';
import axios from 'axios';
import { toast } from 'react-toastify';

const Orders = () => {

  const { backendUrl, token, currency } = useContext(ShopContext);

  const [orderData, setOrderData] = useState([]);
  const [originalOrders, setOriginalOrders] = useState([]);

  const loadOrderData = async () => {
    try {
      if (!token) {
        return null;
      }

      const response = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } });
      if (response.data.success) {
        // Store the original orders for reference (including order IDs)
        setOriginalOrders(response.data.orders);

        let allOrdersItem = [];
        response.data.orders.map((order) => {
          order.items.map((item) => {
            // Add order ID and other order details to each item
            item['orderId'] = order._id;
            item['status'] = order.status;
            item['payment'] = order.payment;
            item['paymentMethod'] = order.paymentMethod;
            item['date'] = order.date;
            allOrdersItem.push(item);
          });
        });
        setOrderData(allOrdersItem.reverse());
      }
    } catch (error) {
      console.error("Error loading orders:", error);
      toast.error("Failed to load orders");
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      if (!token) {
        toast.error("You must be logged in to cancel an order");
        return;
      }

      // Confirm with the user before cancelling
      if (!confirm("Are you sure you want to cancel this order?")) {
        return;
      }

      const response = await axios.post(
        backendUrl + '/api/order/cancel',
        { orderId },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        // Reload the orders to reflect the cancellation
        loadOrderData();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order");
    }
  };

  // Check if an order can be cancelled
  const canCancelOrder = (status) => {
    return status !== "Shipped" &&
           status !== "Out for delivery" &&
           status !== "Delivered" &&
           status !== "Cancelled" &&
           status !== "Payment Failed";
  };

  useEffect(() => {
    loadOrderData();
  }, [token]);

  return (
    <div className='border-t pt-16'>
      <div className='text-2xl'>
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      <div>
        {orderData.map((item, index) => (
          <div key={index} className='py-4 border-t border-b text-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
            <div className='flex items-start gap-6 text-sm'>
              <img className='w-16 sm:w-20' src={item.image[0]} alt="" />
              <div>
                <p className='sm:text-base font-medium'>{item.name}</p>
                <div className='flex items-center gap-3 mt-1 text-base text-gray-700'>
                  <p>{currency}{item.price}</p>
                  <p>Quantity: {item.quantity}</p>
                  <p>Size: {item.size}</p>
                </div>
                <p className='mt-1'>Date: <span className='text-gray-400'>{new Date(item.date).toDateString()}</span></p>
                <p className='mt-1'>Payment: <span className='text-gray-400'>{item.paymentMethod}</span></p>
              </div>
            </div>
            <div className='md:w-1/2 flex justify-between items-center'>
              <div className='flex items-center gap-2'>
                <p className={`min-w-2 h-2 rounded-full ${
                  item.status === "Cancelled" || item.status === "Payment Failed"
                    ? "bg-red-500"
                    : item.status === "Delivered"
                      ? "bg-blue-500"
                      : "bg-green-500"
                }`}></p>
                <p className='text-sm md:text-base'>{item.status}</p>
              </div>
              <div className='flex gap-2'>
                {canCancelOrder(item.status) && (
                  <button
                    onClick={() => cancelOrder(item.orderId)}
                    className='border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2 text-sm font-medium rounded-sm transition-colors'
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={loadOrderData}
                  className='border px-4 py-2 text-sm font-medium rounded-sm'
                >
                  Track Order
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
