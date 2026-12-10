package main

import (
	"fmt"
	"log"

	"medsos-backend/internal/config"
	"medsos-backend/internal/database"
	"medsos-backend/internal/routes"
)

func main() {
	cfg := config.Load()

	db, err := database.NewMySQL(cfg)
	if err != nil {
		log.Fatalf("Inisialisasi database gagal: %v", err)
	}
	defer db.Close()

	if err := database.SeedDemoAccounts(db); err != nil {
		log.Printf("Peringatan: gagal memastikan akun demo: %v", err)
	}

	router := routes.Setup(db, cfg)

	addr := fmt.Sprintf(":%s", cfg.AppPort)
	log.Printf("Backend Media Sosial berjalan di http://localhost%s", addr)
	if err := router.Run(addr); err != nil {
		log.Fatalf("Server berhenti dengan error: %v", err)
	}
}
