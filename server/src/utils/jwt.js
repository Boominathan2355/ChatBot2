import jwt from 'jsonwebtoken';
import config from '../config/index.js';

const generateTokens = userId => {
    const accessToken = jwt.sign({ userId }, config.jwt.accessSecret, {
        expiresIn: config.jwt.accessExpiresIn,
    });

    const refreshToken = jwt.sign({ userId }, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiresIn,
    });

    return { accessToken, refreshToken };
};

const verifyAccessToken = token => {
    try {
        return jwt.verify(token, config.jwt.accessSecret);
    } catch (error) {
        return null;
    }
};

const verifyRefreshToken = token => {
    try {
        return jwt.verify(token, config.jwt.refreshSecret);
    } catch (error) {
        return null;
    }
};

export { generateTokens, verifyAccessToken, verifyRefreshToken };
