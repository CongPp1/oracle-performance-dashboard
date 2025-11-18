import os
import oracledb
from dataclasses import dataclass


@dataclass
class Config:
    oracle_dns: str
    oracle_user: str
    oracle_password: str
    oracle_mode: str = "SYSDBA"
    collect_interval: int = 5

    @staticmethod
    def from_env():
        return Config(
            oracle_dns=os.getenv("ORACLE_DNS", "192.168.56.131:1521/orcl"),
            oracle_user=os.getenv("ORACLE_USER", "sys"),
            oracle_password=os.getenv("ORACLE_PASSWORD",  "oracle"),
            oracle_mode=os.getenv("ORACLE_MODE", "SYSDBA"),
            collect_interval=os.getenv("COLLECT_INTERVAL", 5),
        )
    
    def get_oracle_mode(self):
        if self.oracle_mode.upper() == "SYSDBA":
            return oracledb.AUTH_MODE_SYSDBA
        else:
            return oracledb.AUTH_MODE_DEFAULT