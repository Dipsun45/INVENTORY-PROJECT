import { useState, useEffect } from "react";
import axios from 'axios';

const CustomerProducts = () => {

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [orderData, setOrderData] = useState({
      productId: "",
      quantity: 1,
      total: 0,
      stock: 0,
      price: 0
    })
  
    const fetchProducts = async () => {
        try {
            const response = await axios.get("http://localhost:3000/api/products", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
                },
            });
            if (response.data.success) {
                console.log("products:", response.data.products);
                console.log("categories:", response.data.categories);

                setCategories(response.data.categories || []);
                setProducts(response.data.products || []);
                setFilteredProducts(response.data.products || []);
            } else {
                console.error("Error fetching products:", response.data.message);
                alert("Error fetching products. please try again.");
            }
        } catch (error) {
            console.error("Error fetching suppliers:", error);
        }
    }

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleSearch = (e) => {
        setFilteredProducts(
            products.filter((product) =>
                product.name.toLowerCase().includes(e.target.value.toLowerCase())
            )
        )
    }

    const handleChangeCategory = (e) => {
        const selectedCategoryId = e.target.value;
        if (!selectedCategoryId) {
            setFilteredProducts(products);
        } else {
            setFilteredProducts(
                products.filter((product) => {
                    const catId = typeof product.categoryId === "object"
                        ? product.categoryId?._id
                        : product.categoryId;
                    return catId === selectedCategoryId;
                })
            )
        }
    }

    const getCategoryName = (product) => {
        const cat = product.categoryId;
        if (!cat) return "N/A";
        if (typeof cat === "object") {
            return cat.name || cat.categoryName || cat.title || "N/A";
        }
        const match = categories.find((c) => c._id === cat);
        return match ? (match.name || match.categoryName || "N/A") : "N/A";
    }

    const getStockBadge = (stock) => {
        if (stock === 0) {
            return <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">{stock}</span>;
        } else if (stock < 5) {
            return <span className="bg-yellow-100 text-yellow-600 px-3 py-1 rounded-full text-sm font-semibold">{stock}</span>;
        } else {
            return <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-semibold">{stock}</span>;
        }
    }


  const handleOrderChange = (product) => {
    setOrderData({
      productId : product._id,
      quantity : 1,
      total: product.price,
      stock: product.stock,
      price: product.price
    })
    setOpenModal(true);
  }


   const closeModel = () => {
        setOpenModal(false);
   }


   const handleSubmit = async (e) => {

    e.preventDefault();
    try {
        const response = await axios.post("http://localhost:3000/api/orders/add", orderData ,{
            headers: {
                Authorization: `Bearer ${localStorage.getItem("pos-token")}`,
            },
        });
        if (response.data.success) {
           setOpenModal(false);
           setOrderData({
            productId: "", quantity: 1, stock: 0, total: 0, price: 0
           })
           alert("order added successully");
           fetchProducts();
        }
    }
    catch(error) {
        console.log(error);
        alert("Error" + error);
    }

}

   const increaseQuantity = (e) => {
     if(e.target.value > orderData.stock) {
        alert("Not enought stock");
     }
     else {
        setOrderData((prev) => ({
            ...prev,
            quantity: parseInt(e.target.value),
            total: parseInt(e.target.value) * parseInt(orderData.price)
     }))
     }
   }

    return (
        <div className="p-6">
            <div className="mb-4">
                <h2 className="font-bold text-2xl text-gray-800">Products</h2>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 mb-4">
                <select
                    name="category"
                    className="bg-white border border-gray-300 p-2 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    onChange={handleChangeCategory}
                >
                    <option value="">Select Category</option>
                    {categories.length > 0 ? (
                        categories.map((cat, index) => (
                            <option key={cat._id || index} value={cat._id}>
                                {cat.name || cat.categoryName || "Unnamed"}
                            </option>
                        ))
                    ) : (
                        <option disabled>No categories found</option>
                    )}
                </select>

                <input
                    type="text"
                    placeholder="Search product..."
                    className="border border-gray-300 bg-white rounded-md px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400 w-full sm:w-64"
                    onChange={handleSearch}
                />
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-100 text-gray-700 text-sm uppercase tracking-wide">
                            <th className="p-3 border-b border-gray-200">S NO</th>
                            <th className="p-3 border-b border-gray-200">Product Name</th>
                            <th className="p-3 border-b border-gray-200">Category Name</th>
                            <th className="p-3 border-b border-gray-200">Price</th>
                            <th className="p-3 border-b border-gray-200">Stock</th>
                            <th className="p-3 border-b border-gray-200">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts && filteredProducts.map((product, index) => (
                            <tr
                                key={product._id}
                                className={`text-sm text-gray-700 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-green-50 transition-colors`}
                            >
                                <td className="p-3 border-b border-gray-100">{index + 1}</td>
                                <td className="p-3 border-b border-gray-100 font-medium">{product.name}</td>
                                <td className="p-3 border-b border-gray-100">
                                    {getCategoryName(product)}
                                </td>
                                <td className="p-3 border-b border-gray-100">₹{product.price}</td>
                                <td className="p-3 border-b border-gray-100">
                                    {getStockBadge(product.stock)}
                                </td>
                                <td className="p-3 border-b border-gray-100">
                                    <button 
                                    onClick={() => handleOrderChange(product)}
                                    className="px-3 py-1 bg-green-500 hover:bg-green-700 text-white rounded-md cursor-pointer transition-colors">
                                        Order
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredProducts.length === 0 && (
                    <div className="text-center text-gray-500 py-6">No records found</div>
                )}
            </div>


            {openModal && (


                 <div className='fixed top-0 left-0 w-full h-full bg-black/50 flex justify-center items-center z-20'>
    <div className='bg-white p-4 rounded shadow-md w-1/3 relative'>
      <h1 className='text-xl font-bold'>Place Order </h1>
    <button className='absolute top-4 right-4 font-bold text-lg cursor-pointer' onClick={closeModel}>X</button>
      <form className='flex flex-col gap-4 mt-4' onSubmit={handleSubmit}>
        <input type="number" 
        name="quantity"
        value={orderData.quantity}
        onChange={increaseQuantity}
        min="1"
        placeholder='Increase Quantity' 
        className='border p-1 bg-white rounded px-4'
        />



        <p>{orderData.quantity * orderData.price}</p>


         <div className="flex space-x-2">
                <button
                  type="submit"
                  className="w-full mt-2 rounded-md bg-green-500 text-white p-3 cursor-pointer hover:bg-green-600"
                >
               Save Chnages
                </button>

                  <button
                    type="button"
                    className="w-full mt-2 rounded-md bg-red-500 text-white p-3 cursor-pointer hover:bg-red-600"
                    onClick={closeModel}
                  >
                    Cancel
                  </button>
                
              </div>

      </form>
    </div>
  </div>
            )}




        </div>
    )
}

export default CustomerProducts;