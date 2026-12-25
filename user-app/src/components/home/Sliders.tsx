/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import axiosInstance from "../../services/api/axiosConfig";
import type { Slider } from "../../utils/types/common.types";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, EffectFade } from "swiper/modules";

import("swiper/css");
import("swiper/css/navigation");
import("swiper/css/pagination");
import("swiper/css/effect-fade");

function Sliders() {
  const swiperRef = useRef<any>(null);
  const [sliderList, setSliderList] = useState<Slider[]>([]);
  const fetchSliders = async () => {
    try {
      const response = await axiosInstance.get<{
        data: { data: Slider[] };
      }>(`${API_ENDPOINTS.SLIDERS}`);
      setSliderList(response?.data?.data?.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };
  useEffect(() => {
    fetchSliders();
  }, []);

  return (
    <>
      <Swiper
        ref={swiperRef}
        modules={[Navigation, Pagination, Autoplay, EffectFade]}
        effect="fade"
        speed={1000}
        slidesPerView={1}
        spaceBetween={0}
        navigation
        pagination={{
          clickable: true,
        }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        className="h-full rounded-lg overflow-hidden shadow-lg"
        onInit={(swiper) => {
          swiperRef.current = swiper;
        }}
      >
        {sliderList.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full h-50 md:h-100">
              <img
                className="object-cover w-full h-full"
                src={slide.image_url}
                alt={slide.name || "اسلاید محصولات"}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      <style>{`
.swiper-button-next, .swiper-button-prev {
  background-color: white;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  color: #111;
  border: 2px solid #999;
  transition: all 0.3s ease;
}

.swiper-button-next:hover, .swiper-button-prev:hover {
  background-color: #f5f5f5;
  transform: scale(1.1);
}

.swiper-button-next:after, .swiper-button-prev:after {
  font-size: 12px;
  font-weight: bold;
  color: #999 !important;
}

.swiper {
  height: 100%;
}

.swiper-pagination {
  bottom: 12px !important;
}
.swiper-pagination-bullet {
  width: 14px; 
  height: 14px;
  background-color: #333 !important;
  border-radius: 12px !important; 
  transition: all 150ms ease !important;
}
.swiper-pagination-bullet-active { 
  width: 26px !important;
  background-color: #111 !important; 
}

/* Media Query for Mobile Devices */
@media (max-width: 768px) {
  .swiper-button-next, .swiper-button-prev {
    background-color: transparent; /* Remove background */
    box-shadow: none; /* Remove box shadow */
  }

  .swiper-button-next:hover, .swiper-button-prev:hover {
    background-color: transparent; /* No hover background */
    transform: scale(1); /* No scale effect */
  }
    .swiper-button-next:after, .swiper-button-prev:after {
  font-size: 12px;
  font-weight: bold;
  color: white;
}
}
      `}</style>
    </>
  );
}

export default Sliders;
