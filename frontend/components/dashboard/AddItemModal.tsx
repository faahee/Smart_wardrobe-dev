"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Sparkles, Plus, Image as ImageIcon, Loader2, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/components/ui/Toast";

interface AddItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    itemToEdit?: any;
}

export function AddItemModal({ isOpen, onClose, onSuccess, itemToEdit }: AddItemModalProps) {
    const { showToast } = useToast();
    const [isAiEnabled, setIsAiEnabled] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isProcessingAI, setIsProcessingAI] = useState(false);
    const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);

    // Form state
    const [name, setName] = useState("");
    const [brand, setBrand] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("tops");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Reset or Populate form when itemToEdit changes or modal opens
    useEffect(() => {
        if (isOpen) {
            if (itemToEdit) {
                setName(itemToEdit.name || "");
                setBrand(itemToEdit.brand || "");
                setPrice(itemToEdit.price?.toString() || "");
                setCategory(itemToEdit.category || "tops");
                setImagePreview(itemToEdit.image_url || null);
                setSelectedFile(null); // Clear selected file when editing starts
            } else {
                resetForm();
            }
        }
    }, [isOpen, itemToEdit]);

    const processImageWithAI = async (file: File) => {
        setIsProcessingAI(true);
        try {
            console.log('🚀 Starting Real-time AI Processing...');

            const formData = new FormData();
            formData.append('file', file);

            const apiUrl = process.env.NEXT_PUBLIC_ML_API_URL || 'http://localhost:8000';
            const mlResponse = await fetch(`${apiUrl}/process/`, {
                method: 'POST',
                body: formData,
            });

            if (!mlResponse.ok) throw new Error('ML processing failed');

            const result = await mlResponse.json();
            const mlData = result.data;
            console.log('✅ AI Results:', mlData);

            // 1. Update Preview with Processed Image
            if (mlData.processed_image) {
                const base64Response = await fetch(`data:image/png;base64,${mlData.processed_image}`);
                const blob = await base64Response.blob();
                setProcessedBlob(blob);
                setImagePreview(URL.createObjectURL(blob));
                showToast("✨ Background removed automatically!", "success");
            }

            // 2. Auto-fill Fields
            if (mlData.item_type) {
                if (!name) setName(mlData.item_type.charAt(0).toUpperCase() + mlData.item_type.slice(1));

                const categoryMap: Record<string, string> = {
                    't-shirt': 'tops', 'shirt': 'tops', 'sweater': 'tops', 'hoodie': 'tops',
                    'jacket': 'outerwear', 'jeans': 'bottoms', 'trousers': 'bottoms',
                    'shorts': 'bottoms', 'skirt': 'bottoms', 'dress': 'dresses', 'shoe': 'shoes',
                };

                if (categoryMap[mlData.item_type.toLowerCase()]) {
                    setCategory(categoryMap[mlData.item_type.toLowerCase()]);
                }
            }

        } catch (error) {
            console.error('AI Processing Error:', error);
            showToast("⚠️ AI processing failed. Using original image.", "error");
            // Fallback to original image
            setImagePreview(URL.createObjectURL(file));
            setProcessedBlob(null);
        } finally {
            setIsProcessingAI(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setProcessedBlob(null); // Reset previous AI result

            if (isAiEnabled) {
                // If AI is ON, process immediately
                setImagePreview(URL.createObjectURL(file)); // Show original while processing
                processImageWithAI(file);
            } else {
                // Normal preview
                setImagePreview(URL.createObjectURL(file));
            }
        }
    };

    const toggleAi = () => {
        const newState = !isAiEnabled;
        setIsAiEnabled(newState);

        // If turning ON and we have a file that hasn't been processed yet
        if (newState && selectedFile && !processedBlob && !itemToEdit) {
            processImageWithAI(selectedFile);
        }
    };

    const handleAddItem = async () => {
        if (!name) {
            showToast("Please provide at least a name.", "info");
            return;
        }

        // If not editing, an image is required
        if (!itemToEdit && !selectedFile) {
            showToast("Please provide an image for the new item.", "info");
            return;
        }

        setIsSubmitting(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            let finalImageUrl = itemToEdit?.image_url || null;

            // 1. Upload Image (use processed if available, otherwise original)
            if (selectedFile) {
                const fileToUpload = processedBlob || selectedFile;
                // Use PNG for processed images (they have transparent backgrounds)
                const fileExt = processedBlob ? 'png' : selectedFile.name.split('.').pop();
                const fileName = `${user.id}/${Date.now()}.${fileExt}`;

                console.log('📤 Uploading:', processedBlob ? 'Processed (BG removed)' : 'Original', 'as', fileName);

                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('wardrobe-items')
                    .upload(fileName, fileToUpload);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('wardrobe-items')
                    .getPublicUrl(fileName);

                finalImageUrl = publicUrl;
                console.log('✅ Image uploaded to:', publicUrl);
            }

            // 1. Upload Image (use processed if available, otherwise original)


            // 2. Insert or Update Database
            const itemData = {
                user_id: user.id,
                name,
                brand,
                price: parseFloat(price) || 0,
                category,
                image_url: finalImageUrl,
            };

            if (itemToEdit) {
                // UPDATE
                const { error: dbError } = await supabase
                    .from('items')
                    .update(itemData)
                    .eq('id', itemToEdit.id);

                if (dbError) throw dbError;
                showToast("Item updated successfully!");
            } else {
                // INSERT
                const { error: dbError } = await supabase
                    .from('items')
                    .insert(itemData);

                if (dbError) throw dbError;
                showToast("Item added to your wardrobe!");
            }

            resetForm();
            onClose();
            if (onSuccess) onSuccess();
        } catch (err: any) {
            console.error(err);
            showToast(err.message || "Something went wrong.", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setName("");
        setBrand("");
        setPrice("");
        setCategory("tops");
        setSelectedFile(null);
        setImagePreview(null);
        setProcessedBlob(null);
        setIsAiEnabled(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] transition-opacity"
                    />

                    {/* Modal Container */}
                    <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 sm:p-6 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="w-full max-w-2xl bg-white border border-gray-200 rounded-3xl shadow-2xl overflow-hidden pointer-events-auto relative flex flex-col max-h-[90vh]"
                        >
                            {/* Header */}
                            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900">
                                        {itemToEdit ? "Edit Item" : "Add New Item"}
                                    </h2>
                                    <p className="text-gray-500 text-sm">
                                        {itemToEdit ? "Update your item details" : "Upload a photo to get started"}
                                    </p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-700 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="p-8 overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Left: Image Upload */}
                                    <div className="space-y-4">
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="aspect-[3/4] border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 hover:border-gray-400 transition-all cursor-pointer group relative overflow-hidden"
                                        >
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                className="hidden"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                            />

                                            {imagePreview ? (
                                                <div className="relative w-full h-full">
                                                    <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />

                                                    {isProcessingAI && (
                                                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                                                            <Loader2 className="w-10 h-10 animate-spin mb-2" />
                                                            <p className="font-bold text-sm">Magic in progress...</p>
                                                        </div>
                                                    )}

                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <ImageIcon className="w-10 h-10 text-white" />
                                                        <p className="text-white font-bold ml-2">Change Image</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="p-5 rounded-full bg-white shadow-lg border border-gray-200 mb-4 group-hover:scale-110 group-hover:border-gray-300 transition-all relative z-10">
                                                        <Upload className="w-8 h-8 text-gray-500" />
                                                    </div>
                                                    <p className="text-gray-700 font-bold relative z-10">Click to upload</p>
                                                    <p className="text-gray-400 text-xs relative z-10">or drag and drop</p>
                                                </>
                                            )}
                                        </div>

                                        {/* AI Toggle (Disabled during edit for now) */}
                                        <div
                                            onClick={() => !itemToEdit && !isProcessingAI && toggleAi()}
                                            className={`p-4 rounded-2xl border transition-all flex items-center justify-between group ${itemToEdit ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${isAiEnabled ? 'bg-gray-900 border-gray-900' : 'bg-gray-50 border-gray-200 hover:border-gray-300'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2.5 rounded-xl ${isAiEnabled ? 'bg-white text-gray-900' : 'bg-white text-gray-500 shadow-sm'}`}>
                                                    <Sparkles className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <div className={`font-bold text-sm ${isAiEnabled ? 'text-white' : 'text-gray-700'}`}>
                                                        AI Smart Cut
                                                    </div>
                                                    <div className={`text-xs ${isAiEnabled ? 'text-gray-400' : 'text-gray-500'}`}>Automatically remove background</div>
                                                </div>
                                            </div>
                                            <div className={`w-12 h-7 rounded-full p-1 transition-colors relative ${isAiEnabled ? 'bg-white' : 'bg-gray-300'}`}>
                                                <div className={`w-5 h-5 rounded-full shadow-sm transition-transform ${isAiEnabled ? 'translate-x-5 bg-gray-900' : 'bg-white'}`} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Details Form */}
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Item Name</label>
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="e.g. Vintage Denim Jacket"
                                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all font-medium"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Brand</label>
                                                <input
                                                    type="text"
                                                    value={brand}
                                                    onChange={(e) => setBrand(e.target.value)}
                                                    placeholder="e.g. Levi's"
                                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all font-medium"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Price (₹)</label>
                                                <input
                                                    type="number"
                                                    value={price}
                                                    onChange={(e) => setPrice(e.target.value)}
                                                    placeholder="2999"
                                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all font-medium"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Category</label>
                                            <select
                                                value={category}
                                                onChange={(e) => setCategory(e.target.value)}
                                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all cursor-pointer font-medium appearance-none"
                                            >
                                                <option value="tops">Tops</option>
                                                <option value="bottoms">Bottoms</option>
                                                <option value="outerwear">Outerwear</option>
                                                <option value="dresses">Dresses</option>
                                                <option value="shoes">Shoes</option>
                                                <option value="accessories">Accessories</option>
                                            </select>
                                        </div>

                                        <div className="pt-2">
                                            <button
                                                onClick={handleAddItem}
                                                disabled={isSubmitting || !name}
                                                className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isSubmitting ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : itemToEdit ? (
                                                    <Save className="w-5 h-5" />
                                                ) : (
                                                    <Plus className="w-5 h-5" />
                                                )}
                                                {isSubmitting ? "Saving..." : itemToEdit ? "Update Item" : "Add to Wardrobe"}
                                            </button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
