import { useState, useEffect } from 'react';
import axios from 'axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);



    const fetchOrders = async () => {
           try {
      const response = await axios.get("http://localhost:3000/api/orders/get", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
        },
      });
      if(response.data.success) {

        setOrders(response.data.orders);
      }
      else {
        console.error("Error fetching products:" , response.data.message);
        alert("Error fetching products. please try again.");
      }

        
      
    } catch (error) {
      console.error("Error fetching orders:", error);
    } 
     };


     useEffect(() => {
        fetchOrders();
      }, []);


  return (
        <div className='w-full h-full flex flex-col gap-4 p-4'>
        <h1 className='text-2xl font-bold'>Orders</h1>



<div>
  <table className="w-full border-collapse border border-gray-300 mt-4">
    <thead>
      <tr className="bg-gray-200">
        <th className="border border-gray-300 p-2">S NO</th>
        <th className="border border-gray-300 p-2">Product Name</th>
        <th className="border border-gray-300 p-2">Category Name</th>
        <th className="border border-gray-300 p-2">Quantity</th>
        <th className="border border-gray-300 p-2">Total Price</th>
        <th className="border border-gray-300 p-2">Date</th>
      </tr>
    </thead>
 <tbody>
  {orders && orders.map((product, index) => (
    <tr key={product._id}>
      <td className="border border-gray-300 p-2">{index + 1}</td>
      <td className="border border-gray-300 p-2">{product.product.name}</td>
      <td className="border border-gray-300 p-2">
        {product.product.categoryId.categoryName}
      </td>
      <td className="border border-gray-300 p-2">
        {product.quantity}
      </td>
    
<td className="border border-gray-300 p-2">{product.totalPrice}</td>
<td className="border border-gray-300 p-2">
{new Date(product.orderDate).toLocaleDateString('en-GB')}
</td>
</tr>
))}
</tbody>
</table>
{orders.length === 0 && <div>No records</div>}
</div>
</div>
  );
}
export default Orders;