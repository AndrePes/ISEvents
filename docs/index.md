# ISEvents
**ISEvents** is a regional marketplace platform for event equipment and services. Its goal is to simplify the process of planning events by connecting private customers and businesses with local providers through one centralized platform.

Instead of contacting multiple providers individually, customers can create a single request for the equipment and services they need. ISEvents distributes this request to suitable regional providers, allowing them to respond with availability and offers.

The platform is initially focused on providers in the **Isenbüttel and Gifhorn region in Germany**, while its architecture is designed to support future expansion into additional regions.

ISEvents is built using **TypeScript, React, Vite, Microsoft Azure, Supabase, and Bird**. Azure hosts the application and runs the API and booking worker. Bird sends booking emails to providers and customers. Supabase provides the central PostgreSQL database and supports authentication, storage, real-time functionality, and Row Level Security.

The long-term vision of ISEvents is to create an easy-to-use digital ecosystem for event planning, where customers can discover and request equipment and services, providers can manage incoming requests and bookings, and intelligent features such as conversational AI can further simplify the booking process.

![Architecture](docs/assets/images/isevents-architecture_with_ai.png)
