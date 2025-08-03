package main

import (
	. "github.com/onsi/ginkgo"
	. "github.com/onsi/gomega"
	"github.com/gin-gonic/gin"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"ecommerce-backend/models"
	"gorm.io/gorm"
	"github.com/glebarez/sqlite"
)

func TestAPI(t *testing.T) {
	RegisterFailHandler(Fail)
	RunSpecs(t, "API Suite")
}

var _ = Describe("API", func() {
	var router *gin.Engine

	BeforeEach(func() {
		// Use in-memory SQLite for tests and assign to global db
		var err error
		db, err = gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
		Expect(err).To(BeNil())
		db.AutoMigrate(&models.User{}, &models.Item{}, &models.Cart{}, &models.CartItem{}, &models.Order{}, &models.OrderItem{})

		router = gin.Default()
		// Register routes as in main.go
		router.POST("/users", createUser)
		router.POST("/users/login", loginUser)
		router.POST("/items", createItem)
		router.POST("/carts", createOrAddToCart)
		router.POST("/orders", createOrder)
	})

	It("should create a user", func() {
		w := httptest.NewRecorder()
		req := httptest.NewRequest("POST", "/users", strings.NewReader(`{"username":"testuser","password":"testpass"}`))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)
		Expect(w.Code).To(Equal(http.StatusCreated))
	})

	// Add more tests for login, item creation, cart, and order
})
