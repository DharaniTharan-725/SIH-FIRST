import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Store, Package, Edit, LogOut, Calendar, MapPin, Star, DollarSign, QrCode, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const RetailerDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [scannedProduct, setScannedProduct] = useState<any>(null);
  const [retailerData, setRetailerData] = useState({
    retailerName: "",
    storageConditions: "",
    retailPrice: "",
    retailerLocation: "",
    dateOfArrival: ""
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [scanResult, setScanResult] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle QR file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        if (content) {
          setScanResult(content.trim());
          handleQRScan(content.trim());
        }
      } catch (error) {
        console.error("Error reading QR file:", error);
        toast({
          title: "Error",
          description: "Failed to read QR code file",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
  };

  // Function to handle QR scan and product retrieval
  const handleQRScan = async (encryptedCode: string) => {
    try {
      console.log("Processing QR code:", encryptedCode);
      
      const response = await fetch(`http://localhost:8086/api/retailer/product-details/${encodeURIComponent(encryptedCode)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setScannedProduct(data);
        toast({
          title: "QR Code Processed Successfully!",
          description: `Product ${data.product.productId} details loaded.`,
        });
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to process product",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error processing QR:", error);
      toast({
        title: "Error",
        description: "Failed to process product. Please check if the backend is running on port 8086.",
        variant: "destructive"
      });
    }
  };

  // Manual input for encrypted code
  const handleManualInput = () => {
    if (scanResult.trim()) {
      handleQRScan(scanResult.trim());
    } else {
      toast({
        title: "Error",
        description: "Please enter an encrypted code",
        variant: "destructive"
      });
    }
  };

  const updateProductInfo = async () => {
    if (!scannedProduct) {
      toast({
        title: "Error",
        description: "Please scan a product first",
        variant: "destructive"
      });
      return;
    }
    
    setIsUpdating(true);
    try {
      // Update retailer info in backend
      const response = await fetch(`http://localhost:8086/api/retailer/update-info/${scannedProduct.product.productId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...retailerData,
          // Retailer address will be handled by backend from application.properties
        })
      });
      
      const data = await response.json();
      
      if (data.retailerInfo) {
        toast({
          title: "Product Updated Successfully!",
          description: "Retailer information has been added to the product.",
        });
        
        // Reset form
        setRetailerData({
          retailerName: "",
          storageConditions: "",
          retailPrice: "",
          retailerLocation: "",
          dateOfArrival: ""
        });
        
      } else {
        throw new Error(data.error || "Failed to update product");
      }
    } catch (error: any) {
      console.error("Error updating product:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update product information",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Store className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">AgriChain</span>
            <span className="text-sm bg-warning/10 text-warning px-2 py-1 rounded">Retailer</span>
          </div>
          <Button variant="ghost" onClick={() => navigate("/")}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Retailer Dashboard</h1>
          <p className="text-muted-foreground">Upload product QR codes to add retail information</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* QR Upload & Product Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* QR Upload Card */}
            <Card className="bg-gradient-card border-border shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  Upload Product QR Code
                </CardTitle>
                <CardDescription>
                  Upload the product QR code file to retrieve product details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-4">
                  <Upload className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".txt,.qr,.code"
                    className="hidden"
                  />
                  
                  <Button 
                    onClick={() => fileInputRef.current?.click()} 
                    className="mb-4 w-full"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload QR Code File
                  </Button>
                  
                  <div className="text-sm text-muted-foreground mb-2">OR</div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="manualInput">Enter Encrypted Code Manually</Label>
                    <Input
                      id="manualInput"
                      placeholder="Paste encrypted code here"
                      value={scanResult}
                      onChange={(e) => setScanResult(e.target.value)}
                    />
                    <Button onClick={handleManualInput} variant="outline" className="w-full">
                      Load Product Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Scanned Product Details */}
            {scannedProduct && (
              <Card className="bg-gradient-card border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Product Information
                  </CardTitle>
                  <CardDescription>
                    Original farmer data (Read-only)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Product Name</Label>
                      <p className="font-semibold">{scannedProduct.product.productName}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Category</Label>
                      <Badge variant="secondary" className="capitalize">
                        {scannedProduct.product.category}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Harvest Date</Label>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{scannedProduct.product.dateOfManufacture} at {scannedProduct.product.time}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Farm Location</Label>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{scannedProduct.product.place}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Farmer Quality Rating</Label>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 fill-warning text-warning" />
                        <span className="capitalize">{scannedProduct.product.qualityRating}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Farmer Price</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        <span>₹{scannedProduct.product.priceForFarmer}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground">Description</Label>
                    <p className="text-sm">{scannedProduct.product.description}</p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground">Blockchain Status</Label>
                    <Badge variant="outline" className="bg-success/10 text-success">
                      {scannedProduct.verified ? "Verified" : "Not Verified"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Retailer Update Form - Only show if product is scanned */}
            {scannedProduct && (
              <Card className="bg-gradient-card border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Edit className="h-5 w-5" />
                    Add Retail Information
                  </CardTitle>
                  <CardDescription>
                    Enter your retail details for this product
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="retailerName">Retailer Name *</Label>
                      <Input
                        id="retailerName"
                        placeholder="Your store name"
                        value={retailerData.retailerName}
                        onChange={(e) => setRetailerData(prev => ({ ...prev, retailerName: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="retailPrice">Retail Price (₹) *</Label>
                      <Input
                        id="retailPrice"
                        type="number"
                        placeholder="0.00"
                        value={retailerData.retailPrice}
                        onChange={(e) => setRetailerData(prev => ({ ...prev, retailPrice: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="retailerLocation">Store Location *</Label>
                    <Input
                      id="retailerLocation"
                      placeholder="e.g., Fresh Market, Mumbai"
                      value={retailerData.retailerLocation}
                      onChange={(e) => setRetailerData(prev => ({ ...prev, retailerLocation: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateOfArrival">Date of Arrival *</Label>
                      <Input
                        id="dateOfArrival"
                        type="date"
                        value={retailerData.dateOfArrival}
                        onChange={(e) => setRetailerData(prev => ({ ...prev, dateOfArrival: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="storageConditions">Storage Conditions</Label>
                      <Select 
                        value={retailerData.storageConditions} 
                        onValueChange={(value) => setRetailerData(prev => ({ ...prev, storageConditions: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select storage conditions" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Refrigerated">Refrigerated</SelectItem>
                          <SelectItem value="Room Temperature">Room Temperature</SelectItem>
                          <SelectItem value="Frozen">Frozen</SelectItem>
                          <SelectItem value="Dry Storage">Dry Storage</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button 
                    onClick={updateProductInfo} 
                    className="w-full"
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Submit Retail Information"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Retailer Stats Sidebar */}
          <div className="space-y-6">
            <Card className="bg-gradient-card border-border shadow-card">
              <CardHeader>
                <CardTitle>Your Store Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Products Processed</span>
                  <span className="font-semibold">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Monthly Revenue</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Customer Rating</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-warning text-warning" />
                    <span className="font-semibold">0.0</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RetailerDashboard;