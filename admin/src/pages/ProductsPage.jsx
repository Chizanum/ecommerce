import React from 'react';
import { useState } from 'react';
import { PlusIcon, Trash2Icon, PencilIcon, XIcon, ImageIcon, Loader2Icon } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../lib/api';
import { getStockStatusBadge } from '../lib/utils';
import axiosInstance from '../lib/axios';

function ProductsPage() {

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(null); // null means not editing
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    description: '',
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setimagePreviews] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  //fetch products
  const {
    data: products = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await productApi.getAll();
      return res.products; // 🔥 normalize here
    },
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await axiosInstance.get('/categories');
      return res.data.data;
    },
  });

  const queryClient = useQueryClient();
  // creating, update, deleting
  const createProductMutation = useMutation({
    mutationFn: productApi.create,
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: productApi.update,
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: productApi.delete,
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      stock: '',
      description: '',
    });
    setImages([]);
    setimagePreviews([])
  }

  const handleEdit = (product) => {
    setIsEditing(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      description: product.description,
    });
    setimagePreviews(product.imageUrl)
    setShowModal(true)
  }

  // Cleanup object URLs on unmount or when previews change
  React.useEffect(() => {
    return () => {
      imagePreviews.forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [imagePreviews]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 3) return alert("Maximum of 3 images allowed");

    // Revoke old blob URLs before creating new ones
    imagePreviews.forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });

    setImages(files);
    setimagePreviews(files.map((file) => URL.createObjectURL(file)))
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    // for new products require images
    if (!isEditing && imagePreviews.length === 0) return alert("Please upload at least one image");

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("price", formData.price);
    formDataToSend.append("stock", formData.stock);
    formDataToSend.append("category", formData.category);

    // only append new images if they were selected
    if (images.length > 0) images.forEach((image) => formDataToSend.append("images", image));

    if (isEditing) {
      updateProductMutation.mutate({ id: isEditing._id, formData: formDataToSend });
    } else {
      createProductMutation.mutate(formDataToSend);
    }

  }

  return (
    isLoading
      ? <div className="flex items-center justify-center w-full h-screen">
        <Loader2Icon className="animate-spin size-10 text-primary" />
      </div>
      :
      <div className="space-y-6">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Products</h1>
            <p className="text-base-content/70 mt-1">Manage your product inventory</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn btn-primary gap-2">
            <PlusIcon className="w-5 h-5" />
            <p className='hidden md:inline'>Add Product</p>
          </button>
        </div>

        {/* PRODUCTS GRID */}
        <div className="grid grid-cols-1 gap-4 md:gap-6">
          {products?.map((product) => {
            const status = getStockStatusBadge(product.stock);

            return (
              <div key={product._id} className="grid gap-4">

                {/* ✅ MOBILE CARD */}
                <div className="block md:hidden">
                  <div className="card bg-base-100 shadow-sm">
                    <figure className='max-h-60'>
                      <img
                        src={
                          Array.isArray(product.imageUrl) ? product.imageUrl[0] : (product.imageUrl || "/placeholder.png")
                        }
                        alt={product.name}
                      />
                    </figure>

                    <div className="card-body">
                      <h2 className="card-title">
                        <span className='max-w-[160px] sm:max-w-[220px] md:max-w-none
                          line-clamp-1 md:line-clamp-none'>{product.name}</span>
                        <div className={` badge ${status.class} badge-sm text-sm`}>
                          {status.text}
                        </div>
                      </h2>

                      <p className="text-xs text-base-content/70">
                        {product.category}
                      </p>
                      <div className="flex mt-2 justify-between">
                        <div className='flex gap-3'>
                          <span className="font-bold">₦{product.price}</span>
                          <span className="text-sm">{product.stock} units</span>
                        </div>


                        <div className="card-actions justify-end">
                          <button
                            className="btn btn-sm md:btn-square btn-ghost"
                            onClick={() => handleEdit(product)}
                          >
                            <PencilIcon className="w-5 h-5" />
                          </button>
                          <button
                            className="btn btn-sm md:btn-square btn-ghost text-error"
                            onClick={() => {
                              setDeletingId(product._id);
                              deleteProductMutation.mutate(
                                { id: product._id },
                                {
                                  onSettled: () => setDeletingId(null),
                                }
                              );
                            }}
                          >
                            {deleteProductMutation.isPending && deletingId === product._id ? (
                              <span className="loading loading-spinner"></span>
                            ) : (
                              <Trash2Icon className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ✅ DESKTOP CARD */}
                <div className="hidden md:block">
                  <div className="card bg-base-100 shadow-xl">
                    <div className="card-body">
                      <div className="flex items-center gap-6">
                        <div className="avatar">
                          <div className="w-16 md:w-20 rounded-xl">
                            <img
                              src={
                                Array.isArray(product.imageUrl)
                                  ? product.imageUrl[0]
                                  : (product.imageUrl || "/placeholder.png")
                              }
                              alt={product.name}
                            />
                          </div>
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <h3
                                className="card-title text-base md:text-lg
                          max-w-[160px] sm:max-w-[220px] md:max-w-none
                          line-clamp-2 md:line-clamp-none"
                                title={product.name}
                              >
                                {product.name}
                              </h3>
                              <p className="text-base-content/70 text-sm">{product.category}</p>
                            </div>
                            <div className="shrink-0">
                              <div
                                className={`badge badge-sm md:badge-md ${status.class}
                                    whitespace-nowrap`}
                              >
                                {status.text}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 md:gap-6 mt-4">
                            <div>
                              <p className="text-xs text-base-content/70">Price</p>
                              <p className="font-bold text-base md:text-lg">₦{product.price}</p>
                            </div>
                            <div>
                              <p className="text-xs text-base-content/70">Stock</p>
                              <p className="font-bold text-base md:text-lg">{product.stock} units</p>
                            </div>
                          </div>
                        </div>

                        <div className="card-actions md:self-auto self-start md:mt-0 mt-4">
                          <button
                            className="btn btn-sm md:btn-square btn-ghost"
                            onClick={() => handleEdit(product)}
                          >
                            <PencilIcon className="w-5 h-5" />
                          </button>
                          <button
                            className="btn btn-sm md:btn-square btn-ghost text-error"
                            onClick={() => {
                              setDeletingId(product._id);
                              deleteProductMutation.mutate(
                                { id: product._id },
                                {
                                  onSettled: () => setDeletingId(null),
                                }
                              );
                            }}
                          >
                            {deleteProductMutation.isPending && deletingId === product._id ? (
                              <span className="loading loading-spinner"></span>
                            ) : (
                              <Trash2Icon className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ADD/EDIT PRODUCT MODAL */}

        <input type="checkbox" className="modal-toggle" checked={showModal} readOnly />

        <div className="modal">
          <div className="modal-box max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-2xl">
                {isEditing ? "Edit Product" : "Add New Product"}
              </h3>

              <button onClick={closeModal} className="btn btn-sm btn-circle btn-ghost">
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span>Product Name</span>
                  </label>

                  <input
                    type="text"
                    placeholder="Enter product name"
                    className="input input-bordered"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span>Category</span>
                  </label>
                  <select
                    className="select select-bordered"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span>Price (₦)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="input input-bordered"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span>Stock</span>
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    className="input input-bordered"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-control flex flex-col gap-2">
                <label className="label">
                  <span>Description</span>
                </label>
                <textarea
                  className="textarea textarea-bordered h-24 w-full"
                  placeholder="Enter product description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold text-base flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Product Images
                  </span>
                  <span className="label-text-alt text-xs opacity-60">Max 3 images</span>
                </label>

                <div className="bg-base-200 rounded-xl p-4 border-2 border-dashed border-base-300 hover:border-primary transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="file-input file-input-bordered file-input-primary w-full"
                    required={!isEditing}
                  />

                  {isEditing && (
                    <p className="text-xs text-base-content/60 mt-2 text-center">
                      Leave empty to keep current images
                    </p>
                  )}
                </div>

                {imagePreviews.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="avatar">
                        <div className="w-20 rounded-lg">
                          <img src={preview} alt={`Preview ${index + 1}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn"
                  disabled={createProductMutation.isPending || updateProductMutation.isPending}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={createProductMutation.isPending || updateProductMutation.isPending}
                >
                  {createProductMutation.isPending || updateProductMutation.isPending ? (
                    <span className="loading loading-spinner"></span>
                  ) : isEditing ? (
                    "Update Product"
                  ) : (
                    "Add Product"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
  );
}

export default ProductsPage
