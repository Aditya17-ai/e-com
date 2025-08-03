package models

type User struct {
	ID       uint   `gorm:"primaryKey"`
	Username string `gorm:"unique"`
	Password string
	Cart     Cart
	Orders   []Order
}

type Item struct {
	ID    uint   `gorm:"primaryKey"`
	Name  string
	Price float64
}

type Cart struct {
	ID     uint   `gorm:"primaryKey"`
	UserID uint   `gorm:"unique"`
	Items  []CartItem
}

type CartItem struct {
	ID     uint `gorm:"primaryKey"`
	CartID uint
	ItemID uint
	Item   Item
}

type Order struct {
	ID     uint   `gorm:"primaryKey"`
	UserID uint
	Items  []OrderItem
}

type OrderItem struct {
	ID      uint `gorm:"primaryKey"`
	OrderID uint
	ItemID  uint
	Item    Item
}
