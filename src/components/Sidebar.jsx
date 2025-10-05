import React from 'react';

const Sidebar = () => {
    return (
        <nav>
            <ul>
                <li><a href="/admin">Dashboard</a></li>
                <li><a href="/booking">Agendamentos</a></li>
                <li><a href="/marketplace">Marketplace</a></li>
            </ul>
        </nav>
    );
};

export default Sidebar;
