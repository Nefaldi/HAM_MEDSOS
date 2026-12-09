package routes

import (
	"database/sql"
	"net/http"

	"github.com/gin-gonic/gin"
	"medsos-backend/internal/config"
	"medsos-backend/internal/handlers"
	"medsos-backend/internal/middleware"
	"medsos-backend/internal/repository"
)

func Setup(db *sql.DB, cfg *config.Config) *gin.Engine {
	r := gin.Default()
	r.Use(middleware.CORS(cfg.CORSOrigin))

	userRepo := repository.NewUserRepository(db)
	postRepo := repository.NewPostRepository(db)
	chatRepo := repository.NewChatRepository(db)

	authHandler := handlers.NewAuthHandler(userRepo, cfg.JWTSecret)
	profileHandler := handlers.NewProfileHandler(userRepo)
	postHandler := handlers.NewPostHandler(postRepo)
	chatHandler := handlers.NewChatHandler(chatRepo)

	api := r.Group("/api")
	{
		api.GET("/health", func(c *gin.Context) {
			if err := db.PingContext(c.Request.Context()); err != nil {
				c.JSON(http.StatusServiceUnavailable, gin.H{"status": "error", "database": "disconnected"})
				return
			}
			c.JSON(http.StatusOK, gin.H{"status": "ok", "database": "connected"})
		})

		// Auth
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.GET("/me", middleware.RequireAuth(cfg.JWTSecret), authHandler.Me)
		}

		// Users & Profiles
		api.GET("/users", middleware.RequireAuth(cfg.JWTSecret), profileHandler.ListUsers)
		api.GET("/profiles/:username", profileHandler.GetByUsername)
		api.PUT("/profiles/me", middleware.RequireAuth(cfg.JWTSecret), profileHandler.UpdateMe)

		// Posts, Likes, Comments
		posts := api.Group("/posts")
		{
			posts.GET("", middleware.OptionalAuth(cfg.JWTSecret), postHandler.ListFeed)
			posts.POST("", middleware.RequireAuth(cfg.JWTSecret), postHandler.Create)
			posts.DELETE("/:id", middleware.RequireAuth(cfg.JWTSecret), postHandler.Delete)
			posts.POST("/:id/like", middleware.RequireAuth(cfg.JWTSecret), postHandler.ToggleLike)
			posts.GET("/:id/comments", postHandler.ListComments)
			posts.POST("/:id/comments", middleware.RequireAuth(cfg.JWTSecret), postHandler.CreateComment)
		}

		// Chats
		chats := api.Group("/chats", middleware.RequireAuth(cfg.JWTSecret))
		{
			chats.GET("/:userId", chatHandler.ListConversation)
			chats.POST("", chatHandler.Send)
		}
	}

	return r
}
