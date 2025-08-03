package main

import (
	"net/http"
	"strings"

	"ecommerce-backend/auth"
	"ecommerce-backend/models"
	"github.com/gin-gonic/gin"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var db *gorm.DB

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type,Authorization")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}

func getUserFromToken(c *gin.Context) (*models.User, error) {
	token := c.GetHeader("Authorization")
	if token == "" {
		return nil, http.ErrNoCookie
	}
	token = strings.TrimPrefix(token, "Bearer ")
	claims, err := auth.ValidateJWT(token)
	if err != nil {
		return nil, err
	}
	var user models.User
	if err := db.First(&user, claims.UserID).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

func main() {
	var err error
	db, err = gorm.Open(sqlite.Open("ecommerce.db"), &gorm.Config{})
	if err != nil {
		panic("failed to connect database")
	}
	db.AutoMigrate(&models.User{}, &models.Item{}, &models.Cart{}, &models.CartItem{}, &models.Order{}, &models.OrderItem{})

	r := gin.Default()
	r.Use(CORSMiddleware())
	// User endpoints
	r.POST("/users", createUser)
	r.GET("/users", listUsers)
	r.POST("/users/login", loginUser)
	// Item endpoints
	r.POST("/items", createItem)
	r.GET("/items", listItems)
	// Cart endpoints
	r.POST("/carts", createOrAddToCart)
	r.GET("/carts", listCarts)
	// Order endpoints
	r.POST("/orders", createOrder)
	r.GET("/orders", listOrders)

	r.Run(":8081") // listen and serve on 0.0.0.0:8081
}

// Handler functions
func createUser(c *gin.Context) {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}
	user := models.User{Username: req.Username, Password: req.Password}
	if err := db.Create(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username already exists"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": user.ID, "username": user.Username})
}

func listUsers(c *gin.Context) {
	var users []models.User
	db.Find(&users)
	c.JSON(http.StatusOK, users)
}

func loginUser(c *gin.Context) {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}
	var user models.User
	if err := db.Where("username = ? AND password = ?", req.Username, req.Password).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username/password"})
		return
	}
	token, err := auth.GenerateJWT(user.ID, user.Username)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Token generation failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"token": token})
}

func createItem(c *gin.Context) {
	var req struct {
		Name  string  `json:"name"`
		Price float64 `json:"price"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}
	item := models.Item{Name: req.Name, Price: req.Price}
	db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func listItems(c *gin.Context) {
	var items []models.Item
	db.Find(&items)
	c.JSON(http.StatusOK, items)
}

func createOrAddToCart(c *gin.Context) {
	user, err := getUserFromToken(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	var req struct {
		ItemID uint `json:"item_id"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}
	var cart models.Cart
	if err := db.Where("user_id = ?", user.ID).First(&cart).Error; err != nil {
		cart = models.Cart{UserID: user.ID}
		db.Create(&cart)
	}
	cartItem := models.CartItem{CartID: cart.ID, ItemID: req.ItemID}
	db.Create(&cartItem)
	c.JSON(http.StatusOK, gin.H{"cart_id": cart.ID, "item_id": req.ItemID})
}

func listCarts(c *gin.Context) {
	var carts []models.Cart
	db.Preload("Items.Item").Find(&carts)
	c.JSON(http.StatusOK, carts)
}

func createOrder(c *gin.Context) {
	user, err := getUserFromToken(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	var cart models.Cart
	if err := db.Where("user_id = ?", user.ID).First(&cart).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cart not found"})
		return
	}
	var cartItems []models.CartItem
	db.Where("cart_id = ?", cart.ID).Find(&cartItems)
	if len(cartItems) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cart is empty"})
		return
	}
	order := models.Order{UserID: user.ID}
	db.Create(&order)
	for _, ci := range cartItems {
		orderItem := models.OrderItem{OrderID: order.ID, ItemID: ci.ItemID}
		db.Create(&orderItem)
	}
	db.Where("cart_id = ?", cart.ID).Delete(&models.CartItem{})
	c.JSON(http.StatusOK, gin.H{"order_id": order.ID})
}

func listOrders(c *gin.Context) {
	var orders []models.Order
	db.Preload("Items.Item").Find(&orders)
	c.JSON(http.StatusOK, orders)
}
