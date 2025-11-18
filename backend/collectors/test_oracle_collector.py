import sys, os, json
# Thêm dòng này để Python tìm thấy thư mục core/ khi chạy trực tiếp
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from core.config import Config
from collectors.oracle_collector import OracleCollector
import json

def main():
    print("🚀 Đang khởi động OracleCollector...\n")

    # Doc cau hinh tu moi truong
    cfg = Config.from_env()

    # Tao instance collector
    collector = OracleCollector(
        dsn = cfg.oracle_dns, 
        user = cfg.oracle_user, 
        password = cfg.oracle_password, 
        mode = cfg.get_oracle_mode(), 
        interval = cfg.collect_interval)

    # Goi collector_once() va hien thi ket qua
    print("🚀 Đang thu thập metrics từ Oracle...\n")
    result = collector.collect_once()

    # In ra json
    print(json.dumps(result, indent=4, ensure_ascii=False))

if __name__ == "__main__":
    main()

