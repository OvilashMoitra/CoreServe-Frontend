"use client"
import { Layout } from 'antd';

const { Footer: AntdFooter } = Layout;


const Footer = () => {
    return (
        <>
            <AntdFooter style={{ textAlign: 'center' }}>
                CoreServe  ©2025 Grow your business with us
            </AntdFooter>
        </>
    );
};

export default Footer;